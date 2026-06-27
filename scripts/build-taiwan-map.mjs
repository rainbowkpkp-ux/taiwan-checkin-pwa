import fs from 'node:fs'
import path from 'node:path'
import { geoIdentity, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'

const sourcePath = path.resolve('data/raw/towns-mercator-10t.json')
const outputPath = path.resolve('public/data/taiwan-towns-paths.json')
const source = JSON.parse(fs.readFileSync(sourcePath, 'utf8'))
const towns = feature(source, source.objects.towns)
const counties = feature(source, source.objects.counties)
const nation = feature(source, source.objects.nation)
const width = 640
const height = 900
const projection = geoIdentity().reflectY(true).fitSize([width, height], towns)
const pathBuilder = geoPath(projection).digits(2)

const townPaths = towns.features
  .map((town) => {
    const properties = town.properties
    return {
      id: properties.TOWNCODE,
      countyCode: properties.COUNTYCODE,
      countyName: properties.COUNTYNAME,
      countyNameEn: properties.COUNTYENG,
      townId: properties.TOWNID,
      townCode: properties.TOWNCODE,
      townName: properties.TOWNNAME,
      townNameEn: properties.TOWNENG,
      path: pathBuilder(town),
    }
  })
  .sort((a, b) => a.countyCode.localeCompare(b.countyCode) || a.townCode.localeCompare(b.townCode))

const countyPaths = counties.features
  .map((county) => {
    const properties = county.properties
    return {
      id: properties.COUNTYCODE,
      countyCode: properties.COUNTYCODE,
      countyName: properties.COUNTYNAME,
      countyNameEn: properties.COUNTYENG,
      path: pathBuilder(county),
    }
  })
  .sort((a, b) => a.countyCode.localeCompare(b.countyCode))

const output = {
  source: {
    name: 'taiwan-atlas towns-mercator-10t',
    url: 'https://cdn.jsdelivr.net/npm/taiwan-atlas/towns-mercator-10t.json',
    upstream: 'Ministry of the Interior township boundary, TWD97 latitude and longitude',
  },
  viewBox: `0 0 ${width} ${height}`,
  totalTowns: townPaths.length,
  nationPath: pathBuilder(nation),
  counties: countyPaths,
  towns: townPaths,
}

fs.writeFileSync(outputPath, `${JSON.stringify(output)}\n`)
console.log(`Wrote ${townPaths.length} towns to ${outputPath}`)
