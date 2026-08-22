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
