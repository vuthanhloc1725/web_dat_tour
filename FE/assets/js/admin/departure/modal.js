import { createForm, updateForm, addModal, updateModal } from "./dom.js";
import { accesToken } from "./state.js";
import { renderDepartures } from "./departureList.js";

export const initModal = () => {

    document.querySelector(".btn-add-departure").addEventListener("click", () => {
        createForm.reset();
        document.getElementById("guideIdHidden").value = "";
        document.querySelector("#guide-search-results").style.display = "none";
        addModal.classList.remove("d-none");
    });

    createForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const formData = new FormData(createForm);

        const payload = {
            startDate: formData.get("startDate"),
            guideId: formData.get("guideId") || null
        };
        try {
            const res = await fetch(`http://localhost:8080/api/admin/tour/${window.currentTourId}/departure`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accesToken}`
                },
                body: JSON.stringify(payload)
            });

            const result = await res.json();
            if (!res.ok) throw new Error(result.message);

            alert("thêm thành công!");

            addModal.classList.add("d-none");
            createForm.reset();
            document.getElementById("guideIdHidden").value = "";
            document.querySelector("#guide-search-results").style.display = "none";

            renderDepartures(window.currentTourId);
        } catch (err) {
            alert(err);
            console.log(err);
        }

    });

    updateForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const formData = new FormData(updateForm);

        const payload = {
            startDate: formData.get("startDate"),
            availableSlots: formData.get("availableSlots"),
            guideId: formData.get("guideId") || null
        };

        const departureId = updateModal.dataset.id;
        try {
            const res = await fetch(
                `http://localhost:8080/api/admin/departure/${departureId}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${accesToken}`
                    },
                    body: JSON.stringify(payload)
                }
            );

            const result = await res.json();

            if (!res.ok) throw new Error(result.message);

            alert("Cập nhật thành công!");

            updateModal.classList.add("d-none");

            renderDepartures(window.currentTourId);
        } catch (err) {
            alert(err);
            console.log(err);
        }

    });

    document.addEventListener("click", (e) => {
        if (e.target.classList.contains("cancelBtn") || e.target === addModal || e.target.classList.contains("closeIcon"))
            addModal.classList.add("d-none");

        else if (e.target.classList.contains("cancelUpdateBtn") || e.target === updateModal || e.target.classList.contains("closeUpdateIcon"))
            updateModal.classList.add("d-none");
    });
};