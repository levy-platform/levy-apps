// Talks to one app's Supabase project: its versions, its sign-in, its files.
class AppServer {
  constructor(app) {
    this.app = app;
    this.key = `levy-apps:${app.slug}`;
  }

  get session() {
    try { return JSON.parse(localStorage.getItem(this.key)); } catch { return null; }
  }
  set session(value) {
    try {
      if (value) localStorage.setItem(this.key, JSON.stringify(value));
      else localStorage.removeItem(this.key);
    } catch { /* Private browsing: signed in until the page closes. */ }
  }

  async call(path, { token, body } = {}) {
    const { url, key } = this.app.server;
    const answer = await fetch(url + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        apikey: key,
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
    });
    if (!answer.ok) throw Object.assign(new Error('refused'), { status: answer.status });
    return answer.json();
  }

  /** Newest first. */
  async releases() {
    return this.call('/rest/v1/app_releases?select=version,build,date:published_at,size:size_bytes,notes,path&order=build.desc');
  }

  async signIn(email, password) {
    this.keep(await this.call('/auth/v1/token?grant_type=password', { body: { email, password } }));
  }

  signOut() { this.session = null; }

  keep(answer) {
    this.session = {
      email: answer.user.email,
      token: answer.access_token,
      refresh: answer.refresh_token,
      until: Date.now() + (answer.expires_in - 60) * 1000,
    };
  }

  /** A link to the file that works for one minute. Throws 401 when signed out. */
  async downloadLink(release) {
    let session = this.session;
    if (!session) throw Object.assign(new Error('signed out'), { status: 401 });
    if (Date.now() > session.until) {
      try {
        this.keep(await this.call('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: session.refresh } }));
      } catch (error) {
        if (error.status) { this.signOut(); error.status = 401; }
        throw error;
      }
      session = this.session;
    }
    const { signedURL } = await this.call(`/storage/v1/object/sign/app-releases/${release.path}`, {
      token: session.token, body: { expiresIn: 60 },
    });
    const name = `${this.app.slug}-${release.version}.apk`;
    return `${this.app.server.url}/storage/v1${signedURL}&download=${encodeURIComponent(name)}`;
  }
}
