/* Match the standalone and split builds byte for byte, including the
 * inline digest the browser enforces. No DOM or network needed here. */
const fs=require('node:fs'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const read=name=>fs.readFileSync(name,'utf8').replace(/\r\n/g,'\n').replace(/\n$/,'');
const portable=read('START_HERE.html'),site=read('dist/index.html');
const css=read('dist/course.css'),js=read('dist/course.js');
const hash=createHash('sha256').update(js).digest('base64');
const folded=site.replace('<link rel="stylesheet" href="course.css">',()=>'<style>'+css+'</style>')
 .replace('<script src="course.js"></script>',()=>'<script>'+js+'</script>')
 .replace("script-src 'self'",()=> "script-src 'sha256-"+hash+"'");
assert(folded===portable,'Content, CSS or script digest differs between editions');
assert(portable.startsWith('<!doctype html>\n<html lang="en-GB">'));
assert(portable.includes("connect-src 'none'")&&portable.includes("script-src 'sha256-"+hash+"'"));
assert(!/(?:@import|url\(\s*["']?(?:https?:|\/\/))/i.test(css));
assert(!/<(?:script|img|iframe|embed|link)\s[^>]*(?:src|href)=["'](?:https?:|\/\/)/i.test(portable));
assert(!/C:\\Users\\|file:\/\/\/|localhost:\d+|127\.0\.0\.1:\d+/i.test(portable));
assert(!/<\/?script\b/i.test(js));
assert.deepEqual(fs.readdirSync('dist').sort(),['course.css','course.js','index.html']);
assert.deepEqual(JSON.parse(js.split('\nconst D=')[1].split(';\n// ')[0]),JSON.parse(read('tmp/course.json')));
console.log('One data set, matching script and style, CSP digest and self-contained editions checked.');
