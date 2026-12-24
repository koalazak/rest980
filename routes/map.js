var express = require('express');
var router = express.Router();
var jsonfile = require('jsonfile');
var valuesPath = './config/mapvalues.json';

var limits = {
  offsetX: {fallback: 120, min: -100000, max: 100000},
  offsetY: {fallback: 505, min: -100000, max: 100000},
  sizeW: {fallback: 800, min: 1, max: 10000},
  sizeH: {fallback: 800, min: 1, max: 10000},
  pointIntervalMs: {fallback: 800, min: 1, max: 3600000}
};

function toInteger (value, limit) {
  if (typeof value === 'string' && /^-?\d+$/.test(value)) value = Number(value);
  return Number.isInteger(value) && value >= limit.min && value <= limit.max ? value : null;
}

// The map page prints these inside <script>, so only integers may leave here,
// whatever the file holds.
function readValues () {
  var mapvalues = jsonfile.readFileSync(valuesPath);
  Object.keys(limits).forEach(function (key) {
    var value = toInteger(mapvalues[key], limits[key]);
    mapvalues[key] = value === null ? limits[key].fallback : value;
  });
  return mapvalues;
}

router.get('/', function (req, res) {
  res.render('map', {title: 'Map (experimental)', mapvalues: readValues()});
});

router.post('/values', function (req, res) {
  var mapvalues = readValues();
  var keys = Object.keys(limits);

  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    var sent = req.body[key];
    if (sent === undefined || sent === '') continue;

    var value = toInteger(sent, limits[key]);
    if (value === null) {
      return res.status(400).send({
        message: key + ' must be an integer from ' + limits[key].min + ' to ' + limits[key].max,
        error: {}
      });
    }
    mapvalues[key] = value;
  }

  jsonfile.writeFileSync(valuesPath, mapvalues, {spaces: 2});
  res.json(mapvalues);
});

module.exports = router;
