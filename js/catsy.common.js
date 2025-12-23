class Catsy {
	/**
	 * Request for data of a product stored in CatsyConfig. Requires a callback function which takes 
	 * 
	 * callbackFunction value:
	 * {
	 * 	status: [ok/error]
	 * 	content: [object/string]
	 * }
	 */
	static getCatsyDataForSKU(sku,callbackFunction){
		// Catsy Direct Ajax
		var catsyRequestData = {
			'attributes' : [],
			'filters': [
				{
					'attribute': {
						'key': CatsyConfig.catsySKUAttributeKey
					},
					'operator' : 'is',
					'value': sku
				}
			]
		}
		console.log(catsyRequestData)
		$.ajax({
			type: 'POST',
			url: CatsyConfig.apiURL+'/products/filters?limit=100&offset=0',
			headers: {'Content-Type' : 'application/json', 'Authorization' : CatsyConfig.apiToken},
			data: JSON.stringify(catsyRequestData),
			success: function(response,status){
				var catsyResult = response;
				if (catsyResult.length > 0){
					callbackFunction({
						'status': 'ok',
						'content': catsyResult[0]
					})
				}else{
					callbackFunction({
						'status': 'error',
						'content': 'Unable to find SKU'
					})
				}
			},
			fail: function(response,status){
				callbackFunction({
					'status': 'error',
					'content': response
				})
			}
		})
	} 
	/**
	 * Merge children attributes 
	 * 
	 * RETURNS:
	 * 	array of UNIQUE child attributes
	 */
	static mergeChildAttributes(children,catsyFieldKey,mergeIDField = null) {
		var childrenAttribute = []
		var childrenAttributesRaw = []
		children.forEach((childProduct,index) => {
			var mergedID = childProduct[CatsyConfig.catsySKUAttributeKey]
			// Check for custom MergeIDField which is used to key the output
			if (mergeIDField != undefined){
				mergedID = childProduct[mergeIDField] ?? childProduct[CatsyConfig.catsySKUAttributeKey]
			}

			var childDataElement = childProduct[catsyFieldKey]
			if (childDataElement != null){
				childrenAttribute.push(childDataElement+" ("+mergedID+")")
				if (!childrenAttributesRaw.includes(childDataElement)){
					childrenAttributesRaw.push(childDataElement)
				}
			}
		})

		if (childrenAttribute.length > 0){
			// Check if the raw attributes have a single length.
			// This means all children share same data, and should be combined
			if (childrenAttributesRaw.length == 1){
				childrenAttribute = [childrenAttributesRaw[0]]
			}
		}
		return childrenAttribute
	}
	/**
	 * Filter catsy product child(variants) based on approved classes
	 *
	 * RETURNS:
	 * 	array of variants that fit the provided approved classes
	 */
	static filterCatsyVariants(variants,approvedItemClasses){
		var approvedVariants = variants.filter((element)=>{
			if (approvedItemClasses.includes(element[CatsyConfig.catsyApprovedStatusKey])){
				return element
			}
		})
		return approvedVariants
	}
	/**
	 * Catsy Base SKU. Optional status if to return the parent product sku if given SKU has no variants
	 * 
	 */
	static productBaseSKUWithCatsyProduct(catsyProduct){
		let catsyProductBaseSKU = catsyProduct[CatsyConfig.catsyVariantKey]
		if (catsyProductBaseSKU == null || catsyProductBaseSKU == undefined){
			// No Parent SKU, so just return product sku since it is mostly likely a parent
			// being passed in
			catsyProductBaseSKU = catsyProduct[CatsyConfig.catsySKUAttributeKey]
		}
		return catsyProductBaseSKU
	}
	/**
	 * Get a variant based attribute off of the first variant of a given Catsy Product
	 * 
	 */
	static getVariantAttributeValue(variants,attributeKey){
		if (variants != undefined && variants.length > 0){
			let attributeValue = variants[0][attributeKey]
			if (attributeValue != undefined){
				return attributeValue
			}else{
				return ""
			}
		}else{
			return ""
		}
	}
}



