export const renderPagination = (container, totalPages, currentPage, onPageClick) => {
    // if (totalPages <= 1) {
    //     container.innerHTML = "";
    //     return;
    // }

    let html = "";

    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, currentPage + 2);

    html += `<li class="page-item ${currentPage === 1 ? "disabled" : ""}">
                <a class="page-link" href="#" data-page="first">«</a>
             </li>`;

    html += `<li class="page-item ${currentPage === 1 ? "disabled" : ""}">
                <a class="page-link" href="#" data-page="prev">‹</a>
             </li>`;

    for (let i = start; i <= end; i++) {
        html += `<li class="page-item ${i === currentPage ? "active" : ""}">
                    <a class="page-link" href="#" data-page="${i}">${i}</a>
                 </li>`;
    }

    html += `<li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
                <a class="page-link" href="#" data-page="next">›</a>
             </li>`;

    html += `<li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
                <a class="page-link" href="#" data-page="last">»</a>
             </li>`;

    container.innerHTML = html;

    // Gán sự kiện click với callback
    container.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', (e) => {
            e.preventDefault();
            if (typeof onPageClick === "function") {
                const action = a.dataset.page;
                onPageClick(action);
            }
        });
    });
};