'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { steamGame } = require('./locate');

const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};
// Steam writes Windows paths in its VDF files with doubled backslashes.
const vdfPath = folder => folder.replaceAll('\\', '\\\\');

test('finds Stellaris in a second Steam library, in the folder its app manifest names', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'planner-locate-'));
  const steam = path.join(temp, 'Steam');
  const library = path.join(temp, 'Games', 'SteamLibrary');
  write(path.join(steam, 'steamapps', 'libraryfolders.vdf'), `"libraryfolders"
{
	"0"
	{
		"path"		"${vdfPath(steam)}"
		"apps"
		{
			"730"		"73932997971"
		}
	}
	"1"
	{
		"path"		"${vdfPath(library)}"
		"apps"
		{
			"281990"		"31516277052"
		}
	}
}
`);
  write(path.join(library, 'steamapps', 'appmanifest_281990.acf'), `"AppState"
{
	"appid"		"281990"
	"name"		"Stellaris"
	"installdir"		"Stellaris Beta"
}
`);
  fs.mkdirSync(path.join(library, 'steamapps', 'common', 'Stellaris Beta', 'common', 'pop_jobs'), { recursive: true });

  assert.equal(steamGame(steam), path.join(library, 'steamapps', 'common', 'Stellaris Beta'));
});
