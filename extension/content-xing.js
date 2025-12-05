(async () => {
	const ALERT_MSG =
		"Website has been changed. Please contact farhadham2@gmail.com for new updates.";

	const getTextContent = (selectors) => {
		// If a single string or function is passed, convert it to an array
		const selectorArray = Array.isArray(selectors) ? selectors : [selectors];

		for (const selector of selectorArray) {
			// If it's a function, call it directly
			if (typeof selector === 'function') {
				try {
					const result = selector();
					if (result && result.trim()) {
						return result.trim();
					}
				} catch (e) {
					// Continue to next selector
					continue;
				}
			} else {
				// It's a string selector
				const element = document.querySelector(selector);
				if (element && element.textContent.trim()) {
					return element.textContent.trim();
				}
			}
		}
		return undefined;
	};

	const getElementByIndex = (selector, index = 0) => {
		const elements = document.querySelectorAll(selector);
		if (!elements || elements.length <= index) {
			return undefined;
		}
		return elements[index].textContent.trim();
	};

	// Getting job ID (full URL)
	const url = window.location.href;

	// Wait for page content to load - check for h1 or main element
	const waitForContent = async (maxWait = 3000) => {
		const startTime = Date.now();
		while (Date.now() - startTime < maxWait) {
			const h1 = document.querySelector("h1");
			const main = document.querySelector("main");
			if (h1 || main) {
				// Wait a bit more for dynamic content
				await new Promise(resolve => setTimeout(resolve, 500));
				return;
			}
			await new Promise(resolve => setTimeout(resolve, 100));
		}
	};
	await waitForContent();

	// Job Title - try multiple selectors
	const title = getTextContent([
		"[data-testid='job-details-title'] > h1",
		"[data-testid='job-details-title'] h1",
		"main h1",
		"article h1",
		"h1",
	]);

	// Company Name - try multiple selectors
	const companyName = getTextContent([
		"[data-testid='job-details-company-info-name']",
		"[data-testid='company-name']",
		() => {
			// Look for company name in headings or near title
			const h1 = document.querySelector("h1");
			if (h1) {
				// Check for h2 after h1
				const h2 = h1.nextElementSibling?.querySelector("h2");
				if (h2) return h2.textContent.trim();
				
				// Check parent container for company info
				const container = h1.closest("section, article, main, div");
				if (container) {
					// Look for company name in various places
					const companyHeading = container.querySelector("h2, h3");
					if (companyHeading && companyHeading.textContent.trim()) {
						const text = companyHeading.textContent.trim();
						// Skip if it looks like a section heading (contains common German words)
						if (!text.match(/^(Über|Deine|Dein|Interesse|Gehalts|Unternehmens)/i)) {
							return text;
						}
					}
					
					// Look for company name in paragraphs or divs near the title
					const allElements = container.querySelectorAll("p, div, span");
					for (const el of allElements) {
						const text = el.textContent.trim();
						// Company names are usually short and don't contain common job-related words
						if (text && text.length < 100 && 
						    !text.match(/(Vollzeit|Teilzeit|Hybrid|Remote|€|Gehalt|Bewerbung|Job|Stelle)/i) &&
						    text.match(/^[A-ZÄÖÜ]/)) {
							return text;
						}
					}
				}
			}
			return undefined;
		},
	]);

	// Location - try multiple selectors
	const location = getTextContent([
		"[data-testid='job-fact-location']",
		"[data-testid='job-location']",
		() => {
			// Look for location pattern: "Mainz" or "Mainz + 0 weitere"
			const h1 = document.querySelector("h1");
			if (h1) {
				const container = h1.closest("section, article, main");
				if (container) {
					const text = container.innerText;
					// Match German city names followed by "+" pattern (e.g., "Mainz + 0 weitere")
					const locationMatch = text.match(/([A-ZÄÖÜ][a-zäöüß]+(?:\s+[a-zäöüß]+)*)\s*\+\s*\d+/);
					if (locationMatch) return locationMatch[1].trim();
					
					// Also try without the number pattern
					const locationMatch2 = text.match(/([A-ZÄÖÜ][a-zäöüß]+(?:\s+[a-zäöüß]+)*)\s*\+/);
					if (locationMatch2) return locationMatch2[1].trim();
					
					// Try to find location in paragraphs near the title
					const paragraphs = container.querySelectorAll("p");
					for (const p of paragraphs) {
						const text = p.textContent.trim();
						// Look for German city names (capitalized, single word or compound)
						if (text.match(/^[A-ZÄÖÜ][a-zäöüß]+(?:\s+[a-zäöüß]+)*(?:\s+am\s+[A-ZÄÖÜ][a-zäöüß]+)?$/)) {
							// Common German city patterns
							if (text.match(/(Mainz|Berlin|München|Hamburg|Frankfurt|Köln|Stuttgart|Düsseldorf|Dortmund|Essen|Leipzig|Bremen|Dresden|Hannover|Nürnberg|Duisburg|Bochum|Wuppertal|Bielefeld|Bonn|Münster|Karlsruhe|Mannheim|Augsburg|Wiesbaden|Gelsenkirchen|Mönchengladbach|Braunschweig|Chemnitz|Kiel|Aachen|Halle|Magdeburg|Freiburg|Krefeld|Lübeck|Oberhausen|Erfurt|Rostock|Kassel|Hagen|Hamm|Saarbrücken|Mülheim|Potsdam|Ludwigshafen|Oldenburg|Leverkusen|Osnabrück|Solingen|Heidelberg|Herne|Neuss|Darmstadt|Paderborn|Regensburg|Ingolstadt|Würzburg|Fürth|Wolfsburg|Offenbach|Ulm|Heilbronn|Pforzheim|Göttingen|Bottrop|Trier|Recklinghausen|Reutlingen|Bremerhaven|Koblenz|Bergisch|Gladbach|Remscheid|Erlangen|Moers|Siegen|Hildesheim|Salzgitter)/i)) {
								return text;
							}
						}
					}
				}
			}
			return undefined;
		},
	]);

	// Posting date - try multiple selectors
	const postingDateText = getTextContent([
		"[data-testid='job-details-published-date']",
		"time[datetime]",
		() => {
			// Look for date patterns in the page
			const timeElements = document.querySelectorAll("time");
			for (const time of timeElements) {
				if (time.textContent.trim()) {
					return time.textContent.trim();
				}
			}
			return undefined;
		},
	]);
	const postingDate = postingDateText
		? relativeTimeToISO(postingDateText)
		: undefined;

	// Job Description - try multiple selectors
	const jobDescription = getTextContent([
		"[data-testid='expandable-content']",
		"[data-testid='job-description']",
		"[data-testid='job-details-description']",
		() => {
			// Get main content area
			const main = document.querySelector("main");
			if (main) {
				// Clone to avoid modifying the original
				const clone = main.cloneNode(true);
				// Remove navigation, headers, and other non-description elements
				const toRemove = clone.querySelectorAll("header, nav, h1, .job-header, .job-actions, button, .similar-jobs");
				toRemove.forEach(el => el.remove());
				
				// Get text content
				const text = clone.textContent.trim();
				if (text && text.length > 100) { // Ensure it's substantial content
					return text;
				}
			}
			
			// Fallback: get article content
			const article = document.querySelector("article");
			if (article) {
				const clone = article.cloneNode(true);
				const toRemove = clone.querySelectorAll("header, nav, h1, button");
				toRemove.forEach(el => el.remove());
				const text = clone.textContent.trim();
				if (text && text.length > 100) {
					return text;
				}
			}
			
			return undefined;
		},
	]);

	// ✅ Collect all required variables before creating `data`
	const requiredVars = {
		url,
		title,
		jobDescription,
		companyName,
		location,
	};

	const missing = Object.entries(requiredVars)
		.filter(([_, value]) => !value)
		.map(([key]) => key);

	while (missing.length > 0) {
		alert(`${ALERT_MSG}\nMissing variables: ${missing.join(", ")}`);
		throw new Error(`Missing variables: ${missing.join(", ")}`);
	}

	const data = {
		url,
		title,
		jobDescription,
		companyName,
		postingDate,
		location,
		platform: "Xing",
	};

	// Send data to local API
	chrome.runtime.sendMessage(
		{
			action: "postJobData",
			data,
		},
		(response) => {
			if (response) {
				if (!response.success && response.error) {
					chrome.runtime.sendMessage({
						action: "showError",
						error: response.error,
					});
				} else {
					chrome.runtime.sendMessage({
						action: "showSuccess",
						message: "Job data saved successfully!",
					});
				}
			}
		},
	);
})();

function relativeTimeToISO(relativeTime) {
	const now = new Date();
	const match = relativeTime.match(
		/(\d+)\s*(minute|minutes|hour|hours|day|days|week|weeks|month|months|year|years)\s+ago/,
	);

	if (match) {
		const value = Number.parseInt(match[1], 10);
		const unit = match[2].toLowerCase();

		switch (true) {
			case unit.startsWith("minute"):
				now.setMinutes(now.getMinutes() - value);
				break;
			case unit.startsWith("hour"):
				now.setHours(now.getHours() - value);
				break;
			case unit.startsWith("day"):
				now.setDate(now.getDate() - value);
				break;
			case unit.startsWith("week"):
				now.setDate(now.getDate() - value * 7);
				break;
			case unit.startsWith("month"):
				now.setMonth(now.getMonth() - value);
				break;
			case unit.startsWith("year"):
				now.setFullYear(now.getFullYear() - value);
				break;
			default:
				return undefined;
		}
		return now.toISOString();
	}
	return undefined;
}
