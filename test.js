const { getSubtitleText } = require("./index");
const fs = require("fs");

function getVideoId(url) {
  const match = url.match(/[?&]v=([^&]+)/);
  return match ? match[1] : url;
}

const urls = [
  "https://www.youtube.com/watch?v=Md7mbRPUV_I&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=1&pp=iAQB",
  "https://www.youtube.com/watch?v=L8bUYYbQ0R8&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=2&pp=iAQB",
  "https://www.youtube.com/watch?v=IP_sPVMVdD4&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=3&pp=iAQB",
  "https://www.youtube.com/watch?v=mLFXGbCI5bw&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=4&pp=iAQB",
  "https://www.youtube.com/watch?v=l28U4S59rJY&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=5&pp=iAQB",
  "https://www.youtube.com/watch?v=T91Jx-8Cku0&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=6&pp=iAQB",
  "https://www.youtube.com/watch?v=jS-hLzWMUkI&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=7&pp=iAQB",
  "https://www.youtube.com/watch?v=_I_wa_EOegg&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=8&pp=iAQB",
  "https://www.youtube.com/watch?v=H4Bb8jPxcRU&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=9&pp=iAQB",
  "https://www.youtube.com/watch?v=2svMa91wghU&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=10&pp=iAQB",
  "https://www.youtube.com/watch?v=77upTwjZdwI&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=11&pp=iAQB",
  "https://www.youtube.com/watch?v=KrEKfvpQmiw&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=12&pp=iAQB",
  "https://www.youtube.com/watch?v=pAwYZrhIiXQ&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=13&pp=iAQB",
  "https://www.youtube.com/watch?v=nnGYgt3jawM&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=14&pp=iAQB",
  "https://www.youtube.com/watch?v=2luij2qdYPU&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=15&pp=iAQB",
  "https://www.youtube.com/watch?v=LjxFmKm9lj4&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=16&pp=iAQB0gcJCU0KAYcqIYzv",
  "https://www.youtube.com/watch?v=y_vpga8w_cI&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=17&pp=iAQB",
  "https://www.youtube.com/watch?v=fjf8E9E50jU&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=18&pp=iAQB",
  "https://www.youtube.com/watch?v=7EVQBFz0XTA&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=19&pp=iAQB",
  "https://www.youtube.com/watch?v=EtLNJe8n_s0&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=20&pp=iAQB0gcJCU0KAYcqIYzv",
  "https://www.youtube.com/watch?v=rXPI3ogyXV8&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=21&pp=iAQB0gcJCU0KAYcqIYzv",
  "https://www.youtube.com/watch?v=Lrrs0maiTgE&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=22&pp=iAQB",
  "https://www.youtube.com/watch?v=mKZYi-XHHg8&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=23&pp=iAQB",
  "https://www.youtube.com/watch?v=zM1bQW1wMnQ&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=24&pp=iAQB",
  "https://www.youtube.com/watch?v=-cM5CRdkG7c&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=25&pp=iAQB",
  "https://www.youtube.com/watch?v=cjtv_Umj9RA&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=26&pp=iAQB",
  "https://www.youtube.com/watch?v=ZXiAlPIiqrk&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=27&pp=iAQB",
  "https://www.youtube.com/watch?v=OUI7-bb8-tY&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=28&pp=iAQB",
  "https://www.youtube.com/watch?v=-IN_ypjKSWU&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=29&pp=iAQB",
  "https://www.youtube.com/watch?v=AXoDhYr4htw&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=30&pp=iAQB",
  "https://www.youtube.com/watch?v=LtNvR-vNfLo&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=31&pp=iAQB",
  "https://www.youtube.com/watch?v=aQTYaOH_jpw&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=32&pp=iAQB",
  "https://www.youtube.com/watch?v=DPecg3nBeC4&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=33&pp=iAQB",
  "https://www.youtube.com/watch?v=9eyEXs7DO7Q&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=34&pp=iAQB",
  "https://www.youtube.com/watch?v=NkgY5WVaNwI&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=35&pp=iAQB",
  "https://www.youtube.com/watch?v=fCUpdh7dGVA&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=36&pp=iAQB0gcJCU0KAYcqIYzv",
  "https://www.youtube.com/watch?v=j3cSnLl411I&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=37&pp=iAQB0gcJCU0KAYcqIYzv",
  "https://www.youtube.com/watch?v=fgRLIi4cEg8&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=38&pp=iAQB0gcJCU0KAYcqIYzv",
  "https://www.youtube.com/watch?v=SIickN99fj8&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=39&pp=iAQB",
  "https://www.youtube.com/watch?v=SpGW4RKfUAk&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=40&pp=iAQB0gcJCU0KAYcqIYzv",
  "https://www.youtube.com/watch?v=G59lLrtJRh8&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=41&pp=iAQB",
  "https://www.youtube.com/watch?v=XiH1MZvI5z4&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=42&pp=iAQB",
  "https://www.youtube.com/watch?v=f5hUmerOeDk&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=43&pp=iAQB",
  "https://www.youtube.com/watch?v=xxobGBK5oSc&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=44&pp=iAQB",
  "https://www.youtube.com/watch?v=4Up5ZPxs98I&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=45&pp=iAQB",
  "https://www.youtube.com/watch?v=azs738M-BtI&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=46&pp=iAQB",
  "https://www.youtube.com/watch?v=Y1rDlmUqGrw&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=47&pp=iAQB",
  "https://www.youtube.com/watch?v=dYJOR0Eykj8&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=48&pp=iAQB",
  "https://www.youtube.com/watch?v=AKLL3Yxu45U&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=49&pp=iAQB",
  "https://www.youtube.com/watch?v=zJHYUJF-kBw&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=50&pp=iAQB",
  "https://www.youtube.com/watch?v=cDV89q5tCiA&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=51&pp=iAQB",
  "https://www.youtube.com/watch?v=8W9oSRZXIN8&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=52&pp=iAQB",
  "https://www.youtube.com/watch?v=TiYXCv8YQFw&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=53&pp=iAQB",
  "https://www.youtube.com/watch?v=3OJ9rpDgxtg&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=54&pp=iAQB",
  "https://www.youtube.com/watch?v=LqVanPBV7SI&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=55&pp=iAQB",
  "https://www.youtube.com/watch?v=LJFF4sK9UOw&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=56&pp=iAQB",
  "https://www.youtube.com/watch?v=JwD1H5v2GnI&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=57&pp=iAQB",
  "https://www.youtube.com/watch?v=n0OtOVHgYhc&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=58&pp=iAQB",
  "https://www.youtube.com/watch?v=0gI9oKDGPPw&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=59&pp=iAQB0gcJCU0KAYcqIYzv",
  "https://www.youtube.com/watch?v=NruSAKFNEds&list=PL1yEhKN1A5lPkss7XxmQgZThiJrE27nxz&index=60&pp=iAQB",
];

(async () => {
  for (const url of urls) {
    try {
      console.log(`Processing: ${url}`);
      const text = await getSubtitleText(url, "ko");
      const videoId = getVideoId(url);
      const filename = `transcript/${videoId}.txt`;
      fs.writeFileSync(filename, text, "utf-8");
      console.log(`Saved: ${filename}`);
    } catch (error) {
      console.error(`Error processing ${url}:`, error.message);
    }
  }
  console.log("Done!");
})();
