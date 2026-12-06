import fs from 'node:fs';
import {css,apply} from './style.mjs';
const page=fs.readFileSync(new URL('./fixture.html',import.meta.url),'utf8');
const script='('+apply.toString()+')('+JSON.stringify(css()).replaceAll('<','\\u003c')+');';
fs.writeFileSync(new URL('../交互预览.html',import.meta.url),page.replace('</body>',()=>'<script>'+script+'</script></body>'));
const gallery=fs.readFileSync(new URL('./buttons.html',import.meta.url),'utf8');
// Use the same sheet as the launcher. Only the gallery layout is local.
fs.writeFileSync(new URL('../按钮对照.html',import.meta.url),gallery.replace('</html>',()=>'<script>'+script+'</script></html>'));
