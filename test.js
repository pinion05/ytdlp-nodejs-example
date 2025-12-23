const { getSubtitleText } = require('./index');
const fs = require('fs');

function getVideoId(url) {
  const match = url.match(/[?&]v=([^&]+)/);
  return match ? match[1] : url;
}

const urls = [
  'https://www.youtube.com/watch?v=GzWnusEqcik',
  'https://www.youtube.com/watch?v=c-gKyh__qLA',
  'https://www.youtube.com/watch?v=vDZslRypsh0',
  'https://www.youtube.com/watch?v=TpAvmi1lvUI',
  'https://www.youtube.com/watch?v=Ci1WctnnLtc',
  'https://www.youtube.com/watch?v=MB477ByKo7g',
  'https://www.youtube.com/watch?v=HZf3QpG8wt8',
  'https://www.youtube.com/watch?v=yyd_YzP1ksk',
  'https://www.youtube.com/watch?v=GxUVchJD7aU',
  'https://www.youtube.com/watch?v=xermIlvIc64',
  'https://www.youtube.com/watch?v=BBq_NzXcVM0',
  'https://www.youtube.com/watch?v=kVuaGwwahj8',
  'https://www.youtube.com/watch?v=SAOaZEUY1Rk',
  'https://www.youtube.com/watch?v=9zv0fgmbJUc',
  'https://www.youtube.com/watch?v=4EWzKS3pz7M',
  'https://www.youtube.com/watch?v=bpAorT1P6oc',
  'https://www.youtube.com/watch?v=GGRw-cuLywk',
  'https://www.youtube.com/watch?v=QpSV3sf_ncs',
  'https://www.youtube.com/watch?v=d-17ROq8RUI',
  'https://www.youtube.com/watch?v=9LTV_2zl0b4',
];

(async () => {
  for (const url of urls) {
    try {
      console.log(`Processing: ${url}`);
      const text = await getSubtitleText(url, 'ko');
      const videoId = getVideoId(url);
      const filename = `${videoId}.txt`;
      fs.writeFileSync(filename, text, 'utf-8');
      console.log(`Saved: ${filename}`);
    } catch (error) {
      console.error(`Error processing ${url}:`, error.message);
    }
  }
  console.log('Done!');
})();
