const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/flickr', async (req, res) => {
  const { tag } = req.query;
  try {
    const response = await axios.get(
      `https://www.flickr.com/services/feeds/photos_public.gne?tags=${tag}&format=json&nojsoncallback=1`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'application/json'
        }
      }
    );
    res.json(response.data);
  } catch (error) {
    console.error('Eroare Flickr:', error.message);
    res.status(500).json({ error: 'Eroare la preluarea pozelor' });
  }
});

// Ruta pentru tweets simulate (Groq AI)
app.post('/api/tweets', async (req, res) => {
  const { query } = req.body;
  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama3-8b-8192',
        max_tokens: 1000,
        messages: [
          {
            role: 'system',
            content: `Ești un generator de tweet-uri simulate pentru un proiect universitar.
Generează EXACT 5 tweet-uri realiste în română sau engleză despre subiectul dat.
Răspunde DOAR cu un JSON valid, fără text suplimentar, fără backtick-uri.
Formatul JSON trebuie să fie exact:
{"tweets":[{"username":"nume_user","handle":"@handle","text":"textul tweetului","likes":123,"retweets":45,"time":"2h"}]}
Reguli:
- Textul să fie natural, ca pe Twitter real
- Handle-uri fără spații
- likes între 5 și 9999, retweets între 1 și 999
- time poate fi: "1m","5m","23m","1h","2h","5h","12h","1d"`
          },
          {
            role: 'user',
            content: `Generează 5 tweet-uri simulate despre: "${query}"`
          }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const text = response.data.choices[0].message.content.trim();
    const parsed = JSON.parse(text);
    res.json(parsed);
  } catch (error) {
    console.error('Eroare Groq:', error.message);
    // Fallback cu tweets statice
    res.json({
      tweets: [
        { username: "PhotoLover", handle: "@photo_lover", text: `Tocmai am căutat "${query}" și rezultatele sunt superbe! 📸 #photography`, likes: 142, retweets: 23, time: "2h" },
        { username: "NatureFan", handle: "@nature_fan_ro", text: `${query} photography never gets old. Every shot tells a different story 🌿`, likes: 89, retweets: 12, time: "4h" },
        { username: "VisualArt", handle: "@visual_art_ro", text: `Colecție nouă despre ${query}. Arta vizuală la cel mai bun nivel! ✨`, likes: 234, retweets: 45, time: "1d" },
        { username: "TravelSnaps", handle: "@travel_snaps", text: `${query} is always a good idea 🌍 #travel #photography`, likes: 567, retweets: 89, time: "5h" },
        { username: "MomenteFrumoase", handle: "@momente_ro", text: `Frumusețea lui ${query} surprinsă perfect în imagini 🤩`, likes: 321, retweets: 54, time: "12h" }
      ]
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server pornit pe portul ${PORT}`));