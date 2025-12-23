# PDF Creator_Electron JS
Electron JS app to generate PDFs with data from [Catsy PIM](https://catsy.com).

## App Workflow
1. User enters a list of SKUs and selects a specific template
2. Electron splits the list, and creates a hidden window (pdf-template*YEAR*.html) for each SKU given.
	- There are 2 delays for this step. 
		- First delay is on how quickly windows can open
		- Second delay is to wait for all content to be loaded in the pdf-template.html/js files
3. Each pdf-template window takes the SKU, makes a call to Catsy for data, and renders the data
4. Electron creates a folder on the user's Desktop with the folder name of "pdf_output_(UNIX Timestamp)"
5. After the final delay triggers, Electron writes the content of the window to a pdf via the Chrome printToPDF function.
6. Electron closes the hidden window and waits for next trigger

## File/Directory Explanations
- `/imgs` : Holder for content used for PDFs. Great place to place brand logos or certification icons.
- `/templates/pdf-template.(html/js/css)` : All code for rendering the actual PDF template. You must build each of these files for each template you want to render as a PDF.
- `/templates/spec_keys.js` : Single function that returns which Spec related data should appear on the table within the PDF when rendered. Currently supports both WooCommerce/Catsy Key values with a common Display Name field. These files should be in `/templates/`.
- `/index.(html/js)` : User interaction/App layer for entering SKU lists
- `/js/catsy.config.js` : All the config options for interacting with Catsy API

## Important Notes
- the file `spec_keys.js` is important to control what Catsy related fields actually are rendered as Catsy stores dozens of fields the PDFs don't need. The order of the array in the single function dictates the order the data is rendered for the PDF. See "spec_keys.js Notes" for more abilities for the file.

## spec_keys.js Notes
- This function supports a variety of options to control the spec output.
- Options
	- Simple: Given a `display_name` and `catsy_key` pdf-template will render the attribute if it has values within a HTML table
	- Multi-Field: Given the `multi-field` flag and an array of `keys`, pdf-template.js will render the content. For text separators, add a string in the `keys` array but add a "~" at the start of the string, which will be removed on render. Do not add any spaces at the end of the text separator items as the renderer will add them automatically.
	- Child Actions: Given a valid action in the `child_action` key, pdf-template.js will take all the children for a given product and either `merge` the content or take another action.