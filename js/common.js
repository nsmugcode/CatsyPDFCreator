class FSCore {
	static todayDate(){
		var today = new Date();
		var dd = String(today.getDate()).padStart(2, '0');
		var mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
		var yyyy = today.getFullYear();
		return yyyy+mm+dd;
	}
	static todayYear(){
		var currentData = new Date()
		return currentData.getFullYear()
	}
	static makeSingular(text) {
		const endings = {
			ves: 'fe',
			ies: 'y',
			i: 'us',
			zes: 'ze',
			ses: 's',
			es: 'e',
			s: ''
		};
		return text.replace(
			new RegExp(`(${Object.keys(endings).join('|')})$`), 
			r => endings[r]
		);
	}
	static joinArrayElementsIgnoringEmpty(array,seperator){
		var joinedElements = []
		array.forEach((element,index) => {
			if (element != null && element !== undefined && element.length > 0){
				joinedElements.push(element)
			}
		})
		return joinedElements.join(seperator)
	}
}