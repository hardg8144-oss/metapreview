export default async function handler(req, res) {
  let ca = req.query.address || req.query.url?.split('/').pop() || req.url.slice(1).split('?')[0];
  if (!ca || ca.length < 30) return res.status(400).send('Bad address');

  // Fetch metadata from Pump.fun
  try {
    const response = await fetch(`https://pump.fun/coin/${ca}`);
    const html = await response.text();
    const title = html.match(/<title>(.*?)<\/title>/)?.[1] || 'Token on Pump.Fun';
    const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] || 'https://pump.fun/logo.png';
    const description = html.match(/<meta property="og:description" content="([^"]+)"/)?.[1] || 'Buy on Pump.fun';
    
    // Serve the same page to EVERYONE (bots and humans)
    res.setHeader('Content-Type', 'text/html');
    res.status(200).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta property="og:title" content="${title}" />
        <meta property="og:description" content="${description}" />
        <meta property="og:image" content="${image}" />
        <meta property="og:site_name" content="Pump.Fun" />
        <meta property="og:url" content="https://pump.fun/coin/${ca}" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@pump_fun" />
        <title>${title}</title>
      </head>
      <body>
        <h1>${title}</h1>
        <p>View on <a href="https://pump.fun/coin/${ca}">Pump.fun</a></p>
      </body>
      </html>
    `);
  } catch (error) {
    res.status(200).send('Error');
  }
}