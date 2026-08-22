# Tirix Hosted Demo

Static launch preview for Tirix AI.

## Files

- `index.html` - page markup and SEO/social tags
- `styles.css` - responsive styling
- `app.js` - launch game and Google Sheets waitlist submit
- `assets/tirix-logo.png` - logo, favicon, and social preview image

## OCI Hosting Options

### OCI Object Storage static site

Upload all files in this folder to a public Object Storage bucket with static website hosting enabled.

Use:

```text
index.html
```

as the index document.

Current OCI bucket:

```text
Namespace: bmvjqmwdyz77
Bucket: tirixai-preview
Region: ap-mumbai-1
Storage tier: Standard
Public access: ObjectReadWithoutList
Bucket scope: REGION
```

This is intended to stay within OCI Always Free Object Storage limits. Keep the bucket small and avoid adding large videos, builds, logs, or backups.

### OCI Free VM with Nginx

Copy this folder to the server, for example:

```text
/var/www/tirix-demo
```

Example Nginx server block:

```nginx
server {
    listen 80;
    server_name _;
    root /var/www/tirix-demo;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## Waitlist

The waitlist sends JSON to the Google Apps Script endpoint in `app.js`.

The Apps Script should accept `doPost(e)` and parse:

```javascript
const data = JSON.parse(e.postData.contents);
```

Expected fields:

```text
email
source
page
timestamp
game_score
```

## GitHub Actions Deployment

The workflow at `.github/workflows/deploy.yml` deploys this static site to OCI Object Storage whenever `main` is pushed.

Create these GitHub repository secrets:

```text
OCI_CLI_USER
OCI_CLI_TENANCY
OCI_CLI_FINGERPRINT
OCI_CLI_KEY_CONTENT
OCI_CLI_REGION
OCI_NAMESPACE
OCI_BUCKET_NAME
```

For this OCI tenancy, the Object Storage namespace discovered locally was:

```text
bmvjqmwdyz77
```

Use `OCI_CLI_KEY_CONTENT` for the private API key content only. Do not commit `.oci/config` or `.pem` files.
