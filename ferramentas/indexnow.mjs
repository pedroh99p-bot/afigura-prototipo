// Depois de publicar: node ferramentas/indexnow.mjs . Avisa Bing (e quem usa o Bing, como Copilot e ChatGPT), Yandex e outros que as páginas mudaram. O Google não usa isto: ele lê o sitemap.
// A chave é pública de propósito: é o arquivo public/70d39d4bfd2cd23a23ea57174060b91c.txt que prova que o site é nosso.
const casa = 'https://afigura.com.br', key = '70d39d4bfd2cd23a23ea57174060b91c';
const urlList = [...(await (await fetch(casa + '/sitemap.xml')).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'afigura.com.br', key, keyLocation: `${casa}/${key}.txt`, urlList }) });
console.log(urlList.length, 'páginas,', r.status, r.status < 300 ? 'aceito' : await r.text());
