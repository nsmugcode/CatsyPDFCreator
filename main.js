// Modules to control application life and create native browser window
const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
var ExcelParser = require('node-xlsx');
require('@electron/remote/main').initialize()
app.commandLine.appendSwitch ("disable-http-cache");
// For debugging PDF template
// Dev Process start action
var templateDev = false
let devStatus = false

// Check for test arg
if (process.argv.length > 2) {
	var option = process.argv[2]
	if (option == "--dev_mode") {
		templateDev = true
		devStatus = true
	}
}

const createWindow = () => {
	// Create the browser window.
	const mainWindow = new BrowserWindow({
	width: 800,
	height: 950,
	webPreferences: {
		contextIsolation: false,
		preload: path.join(__dirname, 'js/preload.js'),
		nodeIntegration: true,
		enableRemoteModule: true
	}
	})
	// Check if we are debugging the PDF template html
	if (templateDev) {
		mainWindow.loadFile('templates/pdf-template-2026.html')
		mainWindow.webContents.on('did-finish-load', () => {
			// Pass sample SKU for preloading testing
			var messageContent = {
				"sku": "dev-mode",
				"internal_data": true
			}
			mainWindow.webContents.send('message',messageContent)
		})
		mainWindow.webContents.openDevTools()
	}else{
		mainWindow.loadFile('index.html')
	}

	// Open the DevTools.
	if (devStatus) {
		mainWindow.webContents.openDevTools()
	}
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
	createWindow()
	app.on('activate', () => {
		// On macOS it's common to re-create a window in the app when the
		// dock icon is clicked and there are no other windows open.
		if (BrowserWindow.getAllWindows().length === 0) createWindow()
	})
})
app.on('browser-window-created', (_, window) => {
    require("@electron/remote/main").enable(window.webContents)
})
// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
	if (process.platform !== 'darwin') app.quit()
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
// OS File selection
ipcMain.on('get-desktop-path', (event,arg) =>{
	event.returnValue = app.getPath("desktop")
});
ipcMain.on('get-app-version', (event,arg)=>{
	event.returnValue = app.getVersion()
})
function print(something){
	console.log(something);
}
function todayDate(){
	var today = new Date();
	var dd = String(today.getDate()).padStart(2, '0');
	var mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
	var yyyy = today.getFullYear();

	return mm+'-'+dd+'-'+yyyy;
}
function saveDataToFile(data,fileName){
	var fs = require('fs');
	var writeStream = fs.createWriteStream(path.join(app.getPath("desktop"),fileName+'.xlsx'));
	writeStream.write(data);
	writeStream.on('finish',function(){
		return true
	})
	writeStream.on('error', function(err){
		return false
	});
	writeStream.end();
}
