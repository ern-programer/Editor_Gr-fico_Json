const diagramList = document.getElementById("diagramList");
const diagramName = document.getElementById("diagramName");
const diagramJson = document.getElementById("diagramJson");
const status = document.getElementById("status");

const loadBtn = document.getElementById("loadBtn");
const saveBtn = document.getElementById("saveBtn");
const deleteBtn = document.getElementById("deleteBtn");
const refreshBtn = document.getElementById("refreshBtn");

function setStatus(message, type = "info") {
  status.textContent = message;
  status.className = `status ${type}`;
}

async function refreshList() {
  try {
    const res = await fetch("/api/diagrams");
    const data = await res.json();
    diagramList.innerHTML = "";
    const empty = document.createElement("option");
    empty.value = "";
    empty.textContent = "Seleccioná un diagrama";
    diagramList.appendChild(empty);

    (data.diagrams || []).forEach((item) => {
      const option = document.createElement("option");
      option.value = item.name;
      option.textContent = item.name;
      diagramList.appendChild(option);
    });
    setStatus("Listado actualizado.");
  } catch (err) {
    setStatus(`Error al listar: ${err.message}`, "error");
  }
}

async function loadDiagram(name) {
  if (!name) return;
  try {
    const res = await fetch(`/api/diagrams/${encodeURIComponent(name)}`);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    const payload = data.data?.diagram ?? data.data ?? {};
    diagramJson.value = JSON.stringify(payload, null, 2);
    diagramName.value = name;
    setStatus(`Diagrama cargado: ${name}`);
  } catch (err) {
    setStatus(`Error al cargar: ${err.message}`, "error");
  }
}

async function saveDiagram(name) {
  if (!name) {
    setStatus("Ingresá un nombre antes de guardar.", "error");
    return;
  }
  try {
    const payload = JSON.parse(diagramJson.value || "{}");
    const res = await fetch(`/api/diagrams/${encodeURIComponent(name)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    setStatus(`Diagrama guardado: ${name}`, "success");
    await refreshList();
    diagramList.value = name;
  } catch (err) {
    setStatus(`Error al guardar: ${err.message}`, "error");
  }
}

async function deleteDiagram(name) {
  if (!name) {
    setStatus("Seleccioná un diagrama para borrar.", "error");
    return;
  }
  try {
    const res = await fetch(`/api/diagrams/${encodeURIComponent(name)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    setStatus(`Diagrama eliminado: ${name}`, "success");
    await refreshList();
    diagramList.value = "";
  } catch (err) {
    setStatus(`Error al borrar: ${err.message}`, "error");
  }
}

diagramList.addEventListener("change", () => {
  const name = diagramList.value;
  if (name) {
    loadDiagram(name);
  }
});

refreshBtn.addEventListener("click", refreshList);
loadBtn.addEventListener("click", () => loadDiagram(diagramName.value.trim()));
saveBtn.addEventListener("click", () => saveDiagram(diagramName.value.trim()));
deleteBtn.addEventListener("click", () => deleteDiagram(diagramName.value.trim()));

refreshList();
