require('@testing-library/jest-dom');

// Add React to global scope for JSX in tests
global.React = require('react');

// Mock Next.js server-side APIs
const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// Mock Request and Response for Next.js API routes
class MockRequest {
  constructor(url, init = {}) {
    // Define url as a readonly property
    Object.defineProperty(this, 'url', {
      value: url,
      writable: false,
      enumerable: true,
      configurable: false
    });
    this.method = init.method || 'GET';
    this.headers = new Map(Object.entries(init.headers || {}));
    this._bodyInit = init.body;
  }

  async json() {
    if (this._bodyInit) {
      return JSON.parse(this._bodyInit);
    }
    return {};
  }
}

class MockResponse {
  constructor(body, init = {}) {
    this._body = body;
    this.status = init.status || 200;
    this.ok = this.status >= 200 && this.status < 300;
    this.headers = new Map(Object.entries(init.headers || {}));
  }

  async json() {
    if (typeof this._body === 'string') {
      return JSON.parse(this._body);
    }
    return this._body;
  }

  async text() {
    if (typeof this._body === 'string') {
      return this._body;
    }
    return JSON.stringify(this._body);
  }

  // Static method for NextResponse.json()
  static json(body, init = {}) {
    return new MockResponse(JSON.stringify(body), {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers || {})
      }
    });
  }
}

global.Request = MockRequest;
global.Response = MockResponse;