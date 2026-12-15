// Explicit local Acorn 8 path only. Parse JS; never execute the inspected input.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const [parser,...files] = process.argv.slice(2)
try {
  if (!parser || !files.length) throw Error('usage: syntax.mjs /trusted/acorn.mjs file.js ...')
  const {parse,version} = await import(pathToFileURL(resolve(parser)).href)
  const findings=[]
  for(const file of files){
    const source=readFileSync(file,'utf8')
    if(!source.trim()) throw Error(`empty source ${file}`)
    const ast=parse(source,{ecmaVersion:'latest',sourceType:'module',locations:true})
    function visit(node,context=''){
      if(!node || typeof node!=='object') return
      if(node.type==='CallExpression'){
        const fn=node.callee.property?.name || node.callee.name
        if(['animate','to','from','fromTo','transition','setKeyframes','keyframes','tween'].includes(fn)) context=fn
      }
      if(node.type==='Property'){
        const key=node.key.name ?? node.key.value
        if(['initial','exit','whileHover','animate','variants','transition'].includes(key)) context=key
        if(context && ['opacity','autoAlpha','alpha'].includes(key)){
          findings.push({file,line:node.loc.start.line,rule:'animated-alpha-candidate',
            reason:`${key} inside ${context}: check actual keyframes`,confidence:'review'})
        }
      }
      for(const [key,child] of Object.entries(node)) if(key!=='loc') visit(child,context)
    }
    visit(ast)
  }
  console.log(JSON.stringify({parser:version,files,findings},null,2))
  if(findings.length) process.exitCode=1
} catch(e){ console.error('BLOCKED:',e.message);process.exitCode=2 }
