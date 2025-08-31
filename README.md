# Ecade

## Using

- ether.js

```js
const token = localStorage.getItem('token')
fetch('/api/protected', { headers: { Authorization: `Bearer ${token}` } })
```