document.getElementById('generate-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('transcript', document.getElementById('transcript').files[0]);
    formData.append('prompt', document.getElementById('prompt').value);

    try {
        const response = await fetch('/api/generate', {
            method: 'POST',
            body: formData,
        });
        const data = await response.json();
        if (data.error) {
            alert(data.error);
            return;
        }
        document.getElementById('summary').value = data.summary;
        document.getElementById('summary-section').style.display = 'block';
    } catch (error) {
        alert('Error generating summary');
    }
});

document.getElementById('send-btn').addEventListener('click', async () => {
    const summary = document.getElementById('summary').value;
    const recipients = document.getElementById('recipients').value;

    if (!recipients) {
        alert('Enter at least one email');
        return;
    }

    try {
        const response = await fetch('/api/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ summary, recipients }),
        });
        const data = await response.json();
        if (data.error) {
            alert(data.error);
            return;
        }
        alert(data.message);
    } catch (error) {
        alert('Error sending email');
    }
});