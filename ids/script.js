import { drawIDSTable, listDescriptions } from './ids-utils.js'

const codePointInput = document.getElementById('code-point-input')
const charInput = document.getElementById('char-input')
const leftButton = document.getElementById('left-button')
const rightButton = document.getElementById('right-button')
const CJKUnifiedIdeographIndicator = document.getElementById('cjk-unified-ideograph-indicator')
const IDSUtils = document.getElementById('ids-utils')

let isComposing = false

const holdRepeatTime = 20
const holdThreshold = 500
let holdInterval = null
let holdTimer = null

function filterCodePointInput() {
  codePointInput.value = codePointInput.value.replace(/[^0-9a-fA-F]/g, '').toUpperCase()
}

function truncateCodePointInput() {
  codePointInput.value = Array.from(codePointInput.value).slice(0, 5).join('')
}

function syncCodePointInput() {
  if (charInput.value === '') {
    codePointInput.value = ''
  } else {
    codePointInput.value = charInput.value.codePointAt(0).toString(16).toUpperCase()
  }
}

function syncCharInput() {
  if (codePointInput.value === '') {
    charInput.value = ''
  } else {
    charInput.value = String.fromCodePoint(parseInt(codePointInput.value, 16))
  }
}

function truncateCharInput() {
  charInput.value = Array.from(charInput.value).slice(-1).join('')
}

function decrementCodePoint() {
  let codePoint = parseInt(codePointInput.value, 16)
  if (isNaN(codePoint) || codePoint === 0) {
    codePointInput.value = "0"
  } else {
    codePointInput.value = (codePoint - 1).toString(16).toUpperCase()
  }
}

function incrementCodePoint() {
  let codePoint = parseInt(codePointInput.value, 16)
  if (isNaN(codePoint) || codePoint === 0) {
    codePointInput.value = "1"
  } else {
    codePointInput.value = (codePoint + 1).toString(16).toUpperCase()
  }
}

function resetTimers() {
  clearTimeout(holdTimer)
  clearInterval(holdInterval)
}

function startHold(e, holdAction) {
  if (e.type === 'touchstart') {
    e.preventDefault()
  }

  holdAction()
  resetTimers()

  holdTimer = setTimeout(() => {
    holdInterval = setInterval(holdAction, holdRepeatTime)
  }, holdThreshold)
}

function isCJKUnifiedIdeograph(char) {
  return /^\p{Unified_Ideograph}$/u.test(char)
}

function syncCJKUnifiedIdeographIndicator() {
  if (codePointInput.value && !isCJKUnifiedIdeograph(charInput.value)) {
    CJKUnifiedIdeographIndicator.textContent = 'This is not a CJK Unified Ideograph'
  } else {
    CJKUnifiedIdeographIndicator.textContent = ''
  }
}

function syncIDSUtils() {
  IDSUtils.innerHTML = ''
  if (isCJKUnifiedIdeograph(charInput.value)) {
    const table = drawIDSTable(codePointInput.value)
    table.id = 'ids-table'
    IDSUtils.appendChild(table)

    const list = listDescriptions(codePointInput.value)
    if (list) {
      IDSUtils.append(document.createElement('br'))
      IDSUtils.append(list)
    }
  }
}

codePointInput.addEventListener('input', () => {
  filterCodePointInput()
  truncateCodePointInput()
  syncCharInput()
  syncCJKUnifiedIdeographIndicator()
  syncIDSUtils()
})

charInput.addEventListener('compositionstart', () => {
  isComposing = true
})
charInput.addEventListener('compositionend', () => {
  isComposing = false
  truncateCharInput()
  syncCodePointInput()
  syncCJKUnifiedIdeographIndicator()
  syncIDSUtils()
})
charInput.addEventListener('input', () => {
  if (!isComposing) {
    truncateCharInput()
  }
  syncCodePointInput()
  syncCJKUnifiedIdeographIndicator()
  syncIDSUtils()
})

leftButton.addEventListener('mousedown', (e) => {
  startHold(e, () => {
    decrementCodePoint()
    syncCharInput()
    syncCJKUnifiedIdeographIndicator()
    syncIDSUtils()
  })
})
leftButton.addEventListener('mouseup', resetTimers)
leftButton.addEventListener('mouseleave', resetTimers)

leftButton.addEventListener('touchstart', (e) => {
  startHold(e, () => {
    decrementCodePoint()
    syncCharInput()
    syncCJKUnifiedIdeographIndicator()
    syncIDSUtils()
  })
})
leftButton.addEventListener('touchend', resetTimers)
leftButton.addEventListener('touchcancel', resetTimers)

rightButton.addEventListener('mousedown', (e) => {
  startHold(e, () => {
    incrementCodePoint()
    syncCharInput()
    syncCJKUnifiedIdeographIndicator()
    syncIDSUtils()
  })
})
rightButton.addEventListener('mouseup', resetTimers)
rightButton.addEventListener('mouseleave', resetTimers)

rightButton.addEventListener('touchstart', (e) => {
  startHold(e, () => {
    decrementCodePoint()
    syncCharInput()
    syncCJKUnifiedIdeographIndicator()
    syncIDSUtils()
  })
})
rightButton.addEventListener('touchend', resetTimers)
rightButton.addEventListener('touchcancel', resetTimers)
