const fs = require('fs');
const http = require('http');
const url = require('url');

const overview = fs.readFileSync('./template-overview.html', 'utf-8');
const teamCard = fs.readFileSync('./template-card.html', 'utf-8');
const team = fs.readFileSync('./team.html', 'utf-8');
const data = fs.readFileSync('./data.json', 'utf-8');
const parsedData = JSON.parse(data);

const replaceTeams = (temp, el) => {
  let output = temp.replace(/{%name%}/g, el.name);  
  output = output.replace(/{%LEAGUE%}/g, el.league);
  output = output.replace(/{%RATING%}/g, el.rating);
  output = output.replace(/{%ATTACK%}/g, el.attack);  
  output = output.replace(/{%MIDFIELD%}/g, el.midfield);  
  output = output.replace(/{%DEFENSE%}/g, el.defense);  
  output = output.replace(/{%LOGO%}/g, el.logo);  

  return output;
};

const server = http.createServer((req, res) => {
  const { query, pathname } = url.parse(req.url, true);

 if (pathname.startsWith('/') && (pathname.endsWith('.png') || pathname.endsWith('.jpg') || pathname.endsWith('.jpeg'))) {
  const imagePath = `.${pathname}`;
  console.log('Trying to load image:', imagePath); 

  fs.readFile(imagePath, (err, data) => {
    if (err) {
      console.log('Image NOT found:', imagePath); 
      res.writeHead(404);
      return res.end('Image not found');
    }

    console.log('Image found!', imagePath); 
    
    let contentType = 'image/png';
    if (pathname.endsWith('.jpg') || pathname.endsWith('.jpeg')) {
      contentType = 'image/jpeg';
    } else if (pathname.endsWith('.svg')) {
      contentType = 'image/svg+xml';
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
  return;
}
  if (pathname === '/style.css') {
  fs.readFile('./style.css', 'utf-8', (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('CSS not found');
    }
    res.writeHead(200, { 'Content-Type': 'text/css' });
    res.end(data);
  });
  return;
}

  if (pathname === '/' || pathname === '/overview') {
    const cards = parsedData.map(el => replaceTeams(teamCard, el)).join('');
    const result = overview.replace('{%TEAM_CARDS%}', cards);

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(result);
    return;
  }

  if (pathname === '/team') {
    const id = query.id;
    const teamData = parsedData[id];
     console.log('Team Data:', teamData); 
  console.log('Primary Color:', teamData.primaryColor); 
  console.log('Secondary Color:', teamData.secondaryColor); 
    let output = team.replace(/{%NAME%}/g, teamData.name);
    output = output.replace(/{%LEAGUE%}/g, teamData.league);
    output = output.replace(/{%LOGO%}/g, teamData.logo);
    output = output.replace(/{%RATING%}/g, teamData.rating);
    output = output.replace(/{%ATTACK%}/g, teamData.attack);
    output = output.replace(/{%MIDFIELD%}/g, teamData.midfield);
    output = output.replace(/{%DEFENSE%}/g, teamData.defense);
    
     output = output.replace(/{%PRIMARYCOLOR%}/g, teamData.primaryColor);
  output = output.replace(/{\s*%PRIMARYCOLOR%\s*}/g, teamData.primaryColor);
  output = output.replace(/{%SECONDARYCOLOR%}/g, teamData.secondaryColor);
  output = output.replace(/{\s*%SECONDARYCOLOR%\s*}/g, teamData.secondaryColor);

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(output);
    return;
  }

  res.writeHead(404);
  res.end('Page not found');
});

server.listen(4000, '127.0.0.1', () => {
  console.log('Listening to server on http://127.0.0.1:4000');
});