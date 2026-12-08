const onCategoryChange = (select) => {
  const selectedOption = select.options[select.selectedIndex];
  const units = JSON.parse(selectedOption.dataset.units);

  const unitContainer = document.getElementById("unit");
  const oldUnit = unitContainer.dataset.oldvalue;

  // Clear previous options
  unitContainer.innerHTML =
    '<option value="" disabled>Select unit</option>';

  // Populate units
  units.forEach((unit) => {
    const option = document.createElement("option");

    option.value = unit._id;
    option.textContent = unit.name;

    unitContainer.appendChild(option);

    // Add kilogram when gram is available
    if (unit._id === "g") {
      const kgOption = document.createElement("option");

      kgOption.value = "kg";
      kgOption.textContent = "Kilogram";

      unitContainer.appendChild(kgOption);
    }
  });

  // Restore previously selected unit
  if (oldUnit) {
    unitContainer.value = oldUnit;
  }

  // Clear old value after restoring
  unitContainer.dataset.selected = "";
};

const categorySelect = document.getElementById("categoryId");

if (categorySelect.value) {
  onCategoryChange(categorySelect);
}