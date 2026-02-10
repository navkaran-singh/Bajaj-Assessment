# BFHL Qualifier API

Backend REST API built for Qualifier 1 assessment.

## Base URL

https://bajaj-assessment-1022.onrender.com

## 📋 API Endpoints

### POST /bfhl

Accepts exactly **one** operation per request.

### GET /health

Health check endpoint.

---

## 🔧 Operations

### 1. Fibonacci

**Request:**
```json
POST /bfhl
{
  "fibonacci": 7
}
```

**Response:**
```json
{
  "is_success": true,
  "official_email": "navkaran1913.be23@chitkara.edu.in",
  "data": [0, 1, 1, 2, 3, 5, 8]
}
```

---

### 2. Prime Numbers

**Request:**
```json
POST /bfhl
{
  "prime": [2, 4, 7, 9, 11]
}
```

**Response:**
```json
{
  "is_success": true,
  "official_email": "navkaran1913.be23@chitkara.edu.in",
  "data": [2, 7, 11]
}
```

---

### 3. LCM (Least Common Multiple)

**Request:**
```json
POST /bfhl
{
  "lcm": [12, 18, 24]
}
```

**Response:**
```json
{
  "is_success": true,
  "official_email": "navkaran1913.be23@chitkara.edu.in",
  "data": 72
}
```

---

### 4. HCF (Highest Common Factor)

**Request:**
```json
POST /bfhl
{
  "hcf": [24, 36, 60]
}
```

**Response:**
```json
{
  "is_success": true,
  "official_email": "navkaran1913.be23@chitkara.edu.in",
  "data": 12
}
```

---

### 5. AI Question Answering

**Request:**
```json
POST /bfhl
{
  "AI": "What is the capital city of Maharashtra?"
}
```

**Response:**
```json
{
  "is_success": true,
  "official_email": "navkaran1913.be23@chitkara.edu.in",
  "data": "Mumbai"
}
```

---

### 6. Health Check

**Request:**
```
GET /health
```

**Response:**
```json
{
  "is_success": true,
  "official_email": "navkaran1913.be23@chitkara.edu.in"
}
```

---

## ⚠️ Error Responses

All errors return appropriate HTTP status codes with:

```json
{
  "is_success": false,
  "official_email": "navkaran1913.be23@chitkara.edu.in",
  "error": "Error message here"
}
```

**Common Errors:**
- `400` - Invalid input, validation errors
- `404` - Endpoint not found
- `500` - Internal server error

---

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **AI:** Google Gemini API
- **Deployment:** Render

---

## 📝 License

ISC
