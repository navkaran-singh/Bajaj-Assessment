require('dotenv').config();
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(express.json());

// Configuration
const PORT = process.env.PORT || 3000;
const OFFICIAL_EMAIL = process.env.OFFICIAL_EMAIL || 'your.email@chitkara.edu.in';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

// Initialize Gemini AI
let genAI = null;
let model = null;
if (GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });
}

// Utility Functions
function generateFibonacci(n) {
  if (!Number.isInteger(n) || n <= 0) {
    throw new Error('Input must be a positive integer');
  }
  
  if (n > 10000) {
    throw new Error('Input exceeds maximum allowed value(10,000)');
  }
  
  if (n === 1) return [0];
  
  const fib = [0, 1];
  for (let i = 2; i < n; i++) {
    fib.push(fib[i - 1] + fib[i - 2]);
  }
  return fib;
}

function isPrime(num) {
  if (num < 2) return false;
  if (num === 2) return true;
  if (num % 2 === 0) return false;
  
  for (let i = 3; i <= Math.sqrt(num); i += 2) {
    if (num % i === 0) return false;
  }
  return true;
}

function validateIntegerArray(arr, requirePositive = false) {
  if (!Array.isArray(arr)) {
    throw new Error('Input must be an array');
  }
  
  if (arr.length === 0) {
    throw new Error('Array cannot be empty');
  }
  
  for (let i = 0; i < arr.length; i++) {
    if (!Number.isInteger(arr[i])) {
      throw new Error('All elements must be integers');
    }
    if (requirePositive && arr[i] <= 0) {
      throw new Error('All elements must be positive integers');
    }
  }
}

function filterPrimes(arr) {
  validateIntegerArray(arr, false);
  return arr.filter(num => isPrime(num));
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

function calculateHCF(arr) {
  validateIntegerArray(arr, true);
  return arr.reduce((acc, num) => gcd(acc, num));
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function calculateLCM(arr) {
  validateIntegerArray(arr, true);
  return arr.reduce((acc, num) => lcm(acc, num));
}

async function getAIResponse(question) {
  if (typeof question !== 'string' || question.trim() === '') {
    throw new Error('Question must be a non-empty string');
  }
  
  if (!model) {
    throw new Error('AI API key not configured');
  }
  
  try {
    const prompt = `Answer the following question with a single word only: ${question}`;
    const result = await model.generateContent(prompt);
    const response = result.response;
    const aiText = response.text();
    
    if (!aiText) {
      throw new Error('Invalid AI response');
    }
    
    // Extract single word and strip punctuation
    const singleWord = aiText.trim().split(/\s+/)[0];
    return singleWord.replace(/[^\w]/g, '');
  } catch (error) {
    console.error('AI Error:', error.message);
    
    // Check for quota/rate limit errors
    if (error.message?.toLowerCase().includes('quota') || 
        error.message?.toLowerCase().includes('exceeded') ||
        error.status === 429) {
      throw new Error('Quota exceeded or rate limit reached. Please try again later.');
    }
    
    // Check for too many requests
    if (error.message?.toLowerCase().includes('too many requests')) {
      throw new Error('Too many requests. Please try again later.');
    }
    
    // Check for API key errors
    if (error.message?.toLowerCase().includes('api key') || 
        error.message?.toLowerCase().includes('authentication') ||
        error.status === 401 || 
        error.status === 403) {
      throw new Error('Invalid or unauthorized API key');
    }
    
    // For any other error, throw a generic message
    throw new Error('AI service unavailable');
  }
}

// POST /bfhl endpoint
app.post('/bfhl', async (req, res) => {
  try {
    const body = req.body;
    
    // Validate request body exists
    if (!body || typeof body !== 'object') {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: 'Invalid request body'
      });
    }
    
    const keys = Object.keys(body);
    
    // Validate exactly one key
    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: 'Request must contain exactly one operation key'
      });
    }
    
    const operation = keys[0];
    const input = body[operation];
    let data;
    
    try {
      switch (operation) {
        case 'fibonacci':
          data = generateFibonacci(input);
          break;
          
        case 'prime':
          data = filterPrimes(input);
          break;
          
        case 'lcm':
          data = calculateLCM(input);
          break;
          
        case 'hcf':
          data = calculateHCF(input);
          break;
          
        case 'AI':
          data = await getAIResponse(input);
          break;
          
        default:
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: 'Invalid operation. Allowed: fibonacci, prime, lcm, hcf, AI'
          });
      }
      
      return res.status(200).json({
        is_success: true,
        official_email: OFFICIAL_EMAIL,
        data: data
      });
      
    } catch (error) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: error.message
      });
    }
    
  } catch (error) {
    return res.status(500).json({
      is_success: false,
      official_email: OFFICIAL_EMAIL,
      error: 'Internal server error'
    });
  }
});

// GET /health endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    is_success: false,
    official_email: OFFICIAL_EMAIL,
    error: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Official Email: ${OFFICIAL_EMAIL}`);
  console.log(`AI Integration: ${GEMINI_API_KEY ? 'Enabled' : 'Disabled (set GEMINI_API_KEY)'}`);
});
