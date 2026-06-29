import { pinyin } from 'pinyin-pro';
console.log('群众 →', pinyin('群众', { toneType: 'none', separator: '', type: 'string' }));
console.log('已育 →', pinyin('已育', { toneType: 'none', separator: '', type: 'string' }));
console.log('党员 →', pinyin('党员', { toneType: 'none', separator: '', type: 'string' }));
console.log('汉族 →', pinyin('汉族', { toneType: 'none', separator: '', type: 'string' }));
console.log('群众/array:', pinyin('群众', { toneType: 'none', type: 'array' }));
