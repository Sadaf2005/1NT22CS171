

const express = require('express');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(bodyParser.json());

const urlDatabase = {};
const clickData = {};

/**
 * Helper function to generate a random shortcode.
 * In a production environment, you would want to ensure uniqueness more robustly.
 * @returns {string} A 5-character alphanumeric shortcode.
 */
function generateShortcode() {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 5; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
}


app.post('/shorturls', (req, res) => {
    const { url, validity, shortcode } = req.body;

    // Validate the required 'url' field
    if (!url) {
        return res.status(400).json({ error: 'URL is a required field.' });
    }

    
    let newShortcode = shortcode || generateShortcode();

    
    while (urlDatabase[newShortcode]) {
        if (shortcode) { // If a custom shortcode was provided and is unavailable
            return res.status(409).json({ error: 'The requested shortcode is already in use.' });
        }
        newShortcode = generateShortcode(); // Generate a new one if it's a random one
    }

   
    const validityMinutes = validity || 30;
    const expiryDate = new Date(Date.now() + validityMinutes * 60 * 1000);

    
    urlDatabase[newShortcode] = {
        originalUrl: url,
        creationDate: new Date().toISOString(),
        expiryDate: expiryDate.toISOString(),
    };

   
    clickData[newShortcode] = {
        totalClicks: 0,
        detailedClicks: [],
    };

    const shortLink = `http://hostname:port/${newShortcode}`;

    // Send the success response
    res.status(201).json({
        shortLink: shortLink,
        expiry: expiryDate.toISOString(),
    });
});


app.get('/shorturls/:shortcode', (req, res) => {
    const { shortcode } = req.params;

    
    if (!urlDatabase[shortcode]) {
        return res.status(404).json({ error: 'Shortcode not found.' });
    }

   
    const expiry = new Date(urlDatabase[shortcode].expiryDate);
    if (expiry < new Date()) {
        return res.status(410).json({ error: 'Short link has expired.' });
    }

    const stats = {
        originalUrl: urlDatabase[shortcode].originalUrl,
        creationDate: urlDatabase[shortcode].creationDate,
        expiryDate: urlDatabase[shortcode].expiryDate,
        totalClicks: clickData[shortcode].totalClicks,
        detailedClicks: clickData[shortcode].detailedClicks,
    };

    res.status(200).json(stats);
});


app.get('/:shortcode', (req, res) => {
    const { shortcode } = req.params;
    const urlInfo = urlDatabase[shortcode];

    if (!urlInfo) {
        return res.status(404).send('Short link not found.');
    }

    
    const expiry = new Date(urlInfo.expiryDate);
    if (expiry < new Date()) {
        return res.status(410).send('Short link has expired.');
    }

   
    const referrer = req.get('Referrer') || 'unknown';
    const clickTimestamp = new Date().toISOString();
    
    const geo_location = 'unknown';

    clickData[shortcode].totalClicks++;
    clickData[shortcode].detailedClicks.push({
        timestamp: clickTimestamp,
        source: referrer,
        location: geo_location,
    });

    
    res.redirect(urlInfo.originalUrl);
});


// server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
