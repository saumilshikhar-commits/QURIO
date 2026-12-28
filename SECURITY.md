# Security Policy

## Supported Versions

Security updates are currently provided for the latest version of QURIO on the `main` branch.

## Reporting a Vulnerability

If you discover a potential security vulnerability in QURIO, please report it responsibly.

- Do not disclose vulnerabilities publicly before they have been reviewed.
- Do not exploit vulnerabilities or access data belonging to other users.
- Provide a clear description of the issue and steps to reproduce it.
- Include relevant screenshots or logs where applicable, without exposing sensitive information.

For private reporting, use GitHub's **Report a vulnerability** option under the repository's Security tab, if enabled.

## Security Practices

QURIO follows security practices including:

- Password hashing using bcrypt.
- JWT-based authentication.
- HTTP-only refresh token cookies.
- Rate limiting on sensitive endpoints.
- Input validation and sanitization.
- Security headers using Helmet.
- Environment-based secret management.
- Controlled cross-origin access.

We appreciate responsible security research and contributions to making QURIO safer.

**Every link has a purpose.**
