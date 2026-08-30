const IDSSource = 'https://www.babelstone.co.uk/CJK/IDS.TXT'
const response = await fetch(IDSSource)
if (!response.ok) {
  console.error('IDS.TXT not found')
}
const IDSData = await response.text()

const sources = 'GHMTJKPVUSBXZ'

function getIDSEntry(codePoint) {
  const regex = new RegExp(`^U\\+${codePoint}.*$`, 'm')
  const match = IDSData.match(regex)
  return match?.[0]
}

function getUnencodedComponents(IDSEntry) {
  const regex = new RegExp(`\\{([^}]+?)\\}`, 'g')
  const match = [...IDSEntry.matchAll(regex)]
  return [...new Set(match.map(match => match[1]))]
}

function getUnencodedComponentDescription(number) {
  const regex = new RegExp(`^#\\t\\{${number}\\}\\t(.+)\\t(.+)$`, 'm')
  const match = IDSData.match(regex)
  return [match[1], match[2]]
}

function IDSRegex(source) {
  return new RegExp(`\\^(([^\\$]+?))\\$(?![^)]*(?:\\[${source}|\\d))(?=[^)]*${source})`)
}

function getIDS(codePoint, source) {
  const entry = getIDSEntry(codePoint)
  return entry ? entry.match(IDSRegex(source))[0] : null
}

function getAllIDS(codePoint) {
  const entry = getIDSEntry(codePoint)
  if (!entry) {
    return null
  }
  const idses = []
  for (const source of sources) {
    const regex = IDSRegex(source)
    const [, match] = entry.match(regex) || []
    if (match) {
      idses.push([source, match])
    }
  }
  return idses
}

export function drawIDSTable(codePoint) {
  const table = document.createElement('table')
  const tbody = document.createElement('tbody')

  const idses = getAllIDS(codePoint)

  for (const [source, IDS] of idses) {
    const tr = document.createElement('tr')
    const th = document.createElement('th')
    const td = document.createElement('td')
    th.id = 'ids-source'
    th.textContent = source
    th.scope = 'row'
    td.textContent = IDS
    tr.append(th, td)
    tbody.append(tr)
  }
  table.appendChild(tbody)
  return table
}

export function listDescriptions(codePoint) {
  const IDSEntry = getIDSEntry(codePoint)
  const unencodedComponentsQueue = getUnencodedComponents(IDSEntry)
  if (unencodedComponentsQueue.length == 0) {
    return null
  }

  let unencodedComponents = []
  while (unencodedComponentsQueue.length) {
    const number = unencodedComponentsQueue.shift()
    unencodedComponents.push(number)
    const [, ids] = getUnencodedComponentDescription(number)
    unencodedComponentsQueue.push(...getUnencodedComponents(ids))
  }

  unencodedComponents = [...new Set(unencodedComponents)]
  unencodedComponents.sort((a, b) => a - b)
  
  const div = document.createElement('div')
  div.textContent = "Unencoded components:"
  const table = document.createElement('table')
  table.id = 'unencoded-components'

  for (const number of unencodedComponents) {
    const [description, ids] = getUnencodedComponentDescription(number)
    const tr = document.createElement('tr')
    const th = document.createElement('th')
    const td1 = document.createElement('td')
    const td2 = document.createElement('td')
    th.textContent = `{${number}}`
    td1.textContent = description
    td2.textContent = ids
    tr.append(th, td1, td2)
    table.append(tr)
    div.appendChild(table)
  }
  return div
}