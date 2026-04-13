const messageForm = document.getElementById("message-form");

messageForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(messageForm);

    const payload = {
        fullName: formData.get("fullName"),
        email: formData.get("email") || "",
        phone: formData.get("sdt"),
        subject: formData.get("subject"),
        content: formData.get("message")
    }
    console.log("THÔNG TIN GỬI ĐI", payload);
    try {
        await fetch("http://localhost:8080/api/message", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });
        alert("Gửi thành công");
        messageForm.reset();
    } catch (err) {
        console.log(err);
    }
});