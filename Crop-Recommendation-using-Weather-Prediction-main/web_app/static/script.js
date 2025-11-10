// Small UX improvements: validate and show spinner
document.addEventListener('DOMContentLoaded', function(){
	const form = document.getElementById('predictForm');
	if(!form) return;
	form.addEventListener('submit', function(e){
		// Validate manual fields
		const required = ['N','P','K','temperature','humidity','ph','rainfall'];
		for(const id of required){
			const el = document.getElementById(id);
			if(!el || el.value === ''){
				e.preventDefault();
				alert('Please provide all manual feature values before submitting.');
				return false;
			}
		}
		// show a quick visual feedback
		const btn = form.querySelector('button[type="submit"]');
		if(btn){
			btn.disabled = true;
			btn.textContent = 'Predicting...';
		}
	});
});

console.log('Crop recommendation UI loaded');
