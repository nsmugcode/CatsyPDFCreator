// This file is required by the index.html file and will
// be executed in the renderer process for that window.
// No Node.js APIs are available in this process because
// `nodeIntegration` is turned off. Use `preload.js` to
// selectively enable features needed in the rendering
// process.
const { BrowserWindow } = require('@electron/remote')
let $ = jQuery = require('jquery');
const path = require('path');
const fs = require('fs');

window.addEventListener('load', function () {
	document.getElementById('app-version-info').innerText = "App Version: "+appVersion()
})

var pdfSavingOptions = {
	margins: {
		top: 0.125,
		bottom: 0.125,
		left: 0.125,
		right: 0.125
	},
	pageSize: 'Letter',
	printBackground: false,
	landscape: false
}

function timestampUNIX(){
	return Math.floor(Date.now() / 1000);
}

// Returns the selected option value from the template dropdown
function getSelectedTemplate() {
	let templateSelector = document.getElementById('pdf-template-selector')
	let selectedTemplate = templateSelector.options[templateSelector.selectedIndex].value
	return './templates/'+selectedTemplate
}

var createPDFButton = document.getElementById('create-pdfs')
var groupedProducts = []
createPDFButton.addEventListener('click',()=>{
	$('#progress-container').removeClass('hide')
	$('#completed-status-text').addClass('hide')
	// Create output folder
	let outputFolder = path.join(desktopPath(),'/pdf_output_'+timestampUNIX());
	if (!fs.existsSync(outputFolder)){
		fs.mkdirSync(outputFolder);
	}
	// Create SKU list from input
	var skuList = document.getElementById('sku-gen-list').value
	skuList = skuList.split('\n');

	if (skuList != null && skuList.length > 0){
		skuList.forEach((sku,index)=>{
			// Create a timeout of 2 seconds to prevent Catsy from thinking we are spamming it
			setTimeout(()=>{
				generatePDFForProduct(sku,outputFolder);
			},index*2000)
		})
	}
	// Progress Handling
	let progressInterval = setInterval(()=>{
		// Get list of folder files
		fs.readdir(outputFolder, (err,files)=>{
			let progressAmountElement = document.getElementById('progress-amount')
			let percentageComplete = (files.length/skuList.length)*100

			progressAmountElement.setAttribute('aria-valuenow',"0")
			progressAmountElement.style.width = percentageComplete+"%"
			if (percentageComplete == 100){
				$('#progress-container').addClass('hide')
				$('#completed-status-text').removeClass('hide')
				clearInterval(progressInterval)
			}
		})
	},1500)

});
// Render PDF for given SKU
function generatePDFForProduct(productSKU,outputFolder){
	let template = getSelectedTemplate();

	// Setup message Object
	let internalFlag = false
	if (document.getElementById('internal-content-flag').checked){
		internalFlag = true
	}
	// Setup message Object
	var messageContent = {
		"sku": productSKU,
		"internal_data": internalFlag
	}
	let outputName = document.getElementById("pdf-output-name").value

	// Setup File location
	const filePath =  outputFolder+'/'+productSKU+' '+outputName+'.pdf'
	// Create new Window for rendering template file
	let win = new BrowserWindow({
		show: false,
		webPreferences: {
			contextIsolation: false,
			nodeIntegration: true,
			enableRemoteModule: true
		}
	});
	win.loadFile(template);

	// win.webContents.openDevTools()
	win.webContents.on('did-finish-load', () => {
		win.webContents.send('message',messageContent)
		setTimeout(()=>{
			win.webContents.printToPDF(pdfSavingOptions).then(data => {
				fs.writeFile(filePath, data, function (err) {
					if (err) {
						console.log(err);
					} else {
						console.log('PDF Generated Successfully');
						win.close()
						// $('#rendering-notice').hide();
						// $('#pdf-create-'+firstProduct['Base Item']).text("CREATED!")
					}
				});
			}).catch(error => {
				console.log(error)
			});
		},3500)
	});
}
// Show Preview PDF template HTML
document.getElementById('view-pdf-template').addEventListener('click',()=>{
	let template = getSelectedTemplate();
	// Create new Window for rendering template file
	let win = new BrowserWindow({
		show: true,
		webPreferences: {
			contextIsolation: false,
			nodeIntegration: true,
			enableRemoteModule: true
		}
	});
	win.loadFile(template);
	// win.webContents.openDevTools()
	win.webContents.on('did-finish-load', () => {
		// win.webContents.send('message','TL82412')
	});
})