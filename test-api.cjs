
const fs = require('fs');
const path = require('path');

// Mock dotenv.config()
const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const envLines = envContent.split('\n');
const env = {};
envLines.forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) {
        env[key.trim()] = value.trim();
    }
});

async function testApi() {
    const apiKey = env.AVIATION_STACK_API_KEY;
    const url = `http://api.aviationstack.com/v1/flights?access_key=${apiKey}&flight_iata=BA2490`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        console.log(JSON.stringify(data.data[0], null, 2));
    } catch (error) {
        console.error(error);
    }
}

testApi();
