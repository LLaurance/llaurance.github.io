const SealSources = './SealSources.txt'
const response = await fetch(SealSources)
if (!response.ok) {
  console.error('SealSources.txt not found')
}
const SealData = await response.text()

let SealToCJKMap = new Map()
let CJKToSealMap = new Map()

const SealDataLines = SealData.split('\n')
for (const line of SealDataLines) {
  if (line.startsWith('#')) continue

  const [sealCodeRaw, propertyTag, targetCjkRaw] = line.trim().split(/\s+/)
  if (propertyTag === 'kSEAL_MCJK') {
    const sealCode = parseInt(sealCodeRaw.replace('U+', ''), 16)
    const cjkCode = parseInt(targetCjkRaw, 16)
    SealToCJKMap.set(sealCode, cjkCode)
    if (!CJKToSealMap.has(cjkCode)) {
      CJKToSealMap.set(cjkCode, [])
    }
    CJKToSealMap.get(cjkCode).push(sealCode)
  }
}

const textInput = document.getElementById('text-input')
const output = document.getElementById('output')
const btnSealToCJK = document.getElementById('btn-seal-to-cjk')
const btnCJKToSeal = document.getElementById('btn-cjk-to-seal')

function isSealScript(char) {
  const codePoint = char.codePointAt(0)
  return codePoint >= 0x30000 && codePoint <= 0x3138F
}

function sealToCJK(str) {
  let result = ''
  for (const char of str) {
    const codePoint = char.codePointAt(0)
    const match = SealToCJKMap.get(codePoint)
    result += match ? String.fromCodePoint(match) : char
  }
  return result
}

function CJKToSeal(str) {
  let result = ''
  for (const char of str) {
    const codePoint = char.codePointAt(0)
    const variants = CJKToSealMap.get(codePoint)
    result += variants ? String.fromCodePoint(variants[0]) : char
  }
  return result
}

btnSealToCJK.addEventListener('click', function() {
  output.textContent = sealToCJK(textInput.value)
})

btnCJKToSeal.addEventListener('click', function() {
  output.textContent = CJKToSeal(textInput.value)
})
