/* =========================================
   CLEANROOM FFU SYSTEM
   STEP 06-03-02
   Main Application
========================================= */

import { getEquipment } from "./api.js";


/* =========================================
   01. APPLICATION STATE
========================================= */

let equipmentList = [];

let selectedEquipment = null;

let currentLanguage = "en";

let apiStatusMode = "loading";


/* =========================================
   02. DOM ELEMENTS
========================================= */

const elements = {

    apiStatus:
        document.getElementById("apiStatus"),

    apiStatusText:
        document.getElementById("apiStatusText"),

    languageToggle:
        document.getElementById("languageToggle"),

    manufacturerSelect:
        document.getElementById("manufacturerSelect"),

    modelSelect:
        document.getElementById("modelSelect"),

    equipmentDetails:
        document.getElementById("equipmentDetails"),

    calculateButton:
        document.getElementById("calculateButton"),

    calculationMessage:
        document.getElementById("calculationMessage")

};


/* =========================================
   03. LANGUAGE DICTIONARY
========================================= */

const translations = {

    en: {

        pageTitle:
            "Cleanroom Configuration",

        pageDescription:
            "Configure room parameters and select FFU equipment to evaluate airflow and energy performance.",

        roomTitle:
            "Room Configuration",

        equipmentTitle:
            "FFU Equipment Selection",

        resultsTitle:
            "Engineering Analysis",

        energyTitle:
            "Energy Estimation",

        roomLength:
            "Room Length (m)",

        roomWidth:
            "Room Width (m)",

        roomHeight:
            "Room Height (m)",

        targetACH:
            "Target Air Changes (ACH)",

        manufacturer:
            "Manufacturer",

        model:
            "FFU Model",

        selectManufacturer:
            "Select Manufacturer",

        selectModel:
            "Select Model",

        selectHint:
            "Select an FFU model to view its specifications.",

        requiredFFU:
            "Required FFU Quantity",

        totalAirflow:
            "Total Airflow",

        actualACH:
            "Actual ACH",

        fanPower:
            "Fan Power",

        calculationStatus:
            "Calculation Status",

        calculationMessage:
            "Select an FFU model and configure room parameters to begin engineering calculations.",

        calculate:
            "Calculate Performance",

        energyRate:
            "Electricity Rate (NT$/kWh)",

        operatingHours:
            "Operating Hours per Day",

        dailyEnergy:
            "Daily Energy Consumption",

        monthlyCost:
            "Monthly Electricity Cost",

        annualCost:
            "Annual Electricity Cost",

        connected:
            "Connected",

        loading:
            "Connecting...",

        connectionError:
            "Connection Error",

        apiError:
            "Unable to load FFU data. Please check the API connection.",

        notProvided:
            "Not specified",

        equipmentID:
            "Equipment ID",

        motorType:
            "Motor Type",

        dimensions:
            "Dimensions (L × W × H)",

        airflow:
            "Catalog Airflow Range",

        airflowBasis:
            "Airflow Basis",

        powerRange:
            "Power Range",

        catalogFanPower:
            "Catalog Fan Power",

        ratedPower:
            "Rated Power",

        powerBasis:
            "Power Basis",

        pressure:
            "Pressure Range",

        pressureType:
            "Pressure Type",

        filterType:
            "Filter Type",

        filterDimensions:
            "Filter Dimensions",

        weight:
            "Weight",

        efficiency:
            "Maximum Efficiency",

        verifiedDate:
            "Verified Date",

        notes:
            "Engineering Notes",

        source:
            "Manufacturer Source",

        footer:
            "CLEANROOM LAYOUT & ENERGY DECISION SUPPORT SYSTEM"

    },


    zh: {

        pageTitle:
            "無塵室配置",

        pageDescription:
            "設定無塵室空間參數，選擇 FFU 設備，評估氣流與能源效能。",

        roomTitle:
            "空間參數設定",

        equipmentTitle:
            "FFU 設備選擇",

        resultsTitle:
            "工程分析",

        energyTitle:
            "能源估算",

        roomLength:
            "空間長度 (m)",

        roomWidth:
            "空間寬度 (m)",

        roomHeight:
            "空間高度 (m)",

        targetACH:
            "目標換氣次數 (ACH)",

        manufacturer:
            "設備廠牌",

        model:
            "FFU 型號",

        selectManufacturer:
            "選擇廠牌",

        selectModel:
            "選擇型號",

        selectHint:
            "選擇 FFU 型號以查看設備規格。",

        requiredFFU:
            "所需 FFU 數量",

        totalAirflow:
            "總循環風量",

        actualACH:
            "實際換氣次數",

        fanPower:
            "風機功率",

        calculationStatus:
            "計算狀態",

        calculationMessage:
            "選擇 FFU 型號並設定空間參數後，即可進行工程計算。",

        calculate:
            "計算效能",

        energyRate:
            "電價 (NT$/kWh)",

        operatingHours:
            "每日運轉時數",

        dailyEnergy:
            "每日耗電量",

        monthlyCost:
            "每月電費",

        annualCost:
            "每年電費",

        connected:
            "連線成功",

        loading:
            "連線中...",

        connectionError:
            "連線錯誤",

        apiError:
            "無法取得 FFU 資料，請檢查 API 連線。",

        notProvided:
            "未提供資料",

        equipmentID:
            "設備編號",

        motorType:
            "馬達類型",

        dimensions:
            "設備尺寸 (長 × 寬 × 高)",

        airflow:
            "型錄風量範圍",

        airflowBasis:
            "風量資料依據",

        powerRange:
            "功率範圍",

        catalogFanPower:
            "型錄風機功率",

        ratedPower:
            "額定功率",

        powerBasis:
            "功率資料依據",

        pressure:
            "壓力範圍",

        pressureType:
            "壓力類型",

        filterType:
            "濾網類型",

        filterDimensions:
            "濾網尺寸",

        weight:
            "設備重量",

        efficiency:
            "最高效率",

        verifiedDate:
            "資料查證日期",

        notes:
            "工程備註",

        source:
            "原廠資料來源",

        footer:
            "無塵室配置與能源決策輔助系統"

    }

};


/* =========================================
   04. HELPER FUNCTIONS
========================================= */

function escapeHTML(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


function displayValue(value, suffix = "") {

    const t = translations[currentLanguage];

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {

        return t.notProvided;

    }

    return `${value}${suffix}`;

}


function displayRange(min, max, suffix = "") {

    const t = translations[currentLanguage];

    if (
        min === null ||
        min === undefined ||
        max === null ||
        max === undefined
    ) {

        return t.notProvided;

    }

    return `${min}–${max} ${suffix}`;

}


function getSelectedTranslation() {

    return translations[currentLanguage];

}


/* =========================================
   05. API STATUS
========================================= */

function updateAPIStatus(mode) {

    apiStatusMode = mode;

    const t = getSelectedTranslation();

    elements.apiStatus.classList.remove(
        "connected",
        "error"
    );

    if (mode === "connected") {

        elements.apiStatus.classList.add(
            "connected"
        );

        elements.apiStatusText.textContent =
            `${t.connected} · ${equipmentList.length} FFUs`;

    } else if (mode === "error") {

        elements.apiStatus.classList.add(
            "error"
        );

        elements.apiStatusText.textContent =
            t.connectionError;

    } else {

        elements.apiStatusText.textContent =
            t.loading;

    }

}


/* =========================================
   06. LOAD MANUFACTURERS
========================================= */

function loadManufacturers() {

    const select =
        elements.manufacturerSelect;

    const t = getSelectedTranslation();

    const manufacturers = [
        ...new Set(
            equipmentList
                .map(item => item.manufacturer)
                .filter(Boolean)
        )
    ].sort();

    select.innerHTML = "";

    const defaultOption =
        document.createElement("option");

    defaultOption.value = "";
    defaultOption.textContent =
        t.selectManufacturer;

    select.appendChild(defaultOption);

    manufacturers.forEach(manufacturer => {

        const option =
            document.createElement("option");

        option.value = manufacturer;
        option.textContent = manufacturer;

        select.appendChild(option);

    });

}


/* =========================================
   07. LOAD MODELS
========================================= */

function loadModels(manufacturer) {

    const select =
        elements.modelSelect;

    const t = getSelectedTranslation();

    select.innerHTML = "";

    const defaultOption =
        document.createElement("option");

    defaultOption.value = "";
    defaultOption.textContent =
        t.selectModel;

    select.appendChild(defaultOption);

    const models = equipmentList.filter(
        item =>
            item.manufacturer === manufacturer
    );

    models.forEach(item => {

        const option =
            document.createElement("option");

        option.value = item.id;

        const modelName =
            currentLanguage === "zh"
                ? item.model_zh || item.model
                : item.model;

        option.textContent =
            `${modelName} (${item.id})`;

        select.appendChild(option);

    });

    select.disabled = models.length === 0;

}


/* =========================================
   08. EQUIPMENT DETAILS
========================================= */

function renderEquipmentDetails(item) {

    const t = getSelectedTranslation();

    const dimensions = [
        item.length_mm,
        item.width_mm,
        item.height_mm
    ];

    const filterDimensions = [
        item.filter_length_mm,
        item.filter_width_mm,
        item.filter_depth_mm
    ];

    const dimensionText =
        dimensions.every(
            value =>
                value !== null &&
                value !== undefined
        )
            ? dimensions.join(" × ") + " mm"
            : t.notProvided;

    const filterDimensionText =
        filterDimensions.every(
            value =>
                value !== null &&
                value !== undefined
        )
            ? filterDimensions.join(" × ") + " mm"
            : t.notProvided;


    const specifications = [

        {
            label: t.equipmentID,
            value: item.id
        },

        {
            label: t.motorType,
            value: item.motor_type
        },

        {
            label: t.dimensions,
            value: dimensionText
        },

        {
            label: t.airflow,
            value: displayRange(
                item.airflow_min_m3h,
                item.airflow_max_m3h,
                "m³/h"
            )
        },

        {
            label: t.airflowBasis,
            value: item.airflow_basis
        },

        {
            label: t.powerRange,
            value: displayRange(
                item.power_min_w,
                item.power_max_w,
                "W"
            )
        },

        {
            label: t.catalogFanPower,
            value: displayValue(
                item.catalog_fan_power_w,
                " W"
            )
        },

        {
            label: t.ratedPower,
            value: displayValue(
                item.rated_power_w,
                " W"
            )
        },

        {
            label: t.powerBasis,
            value: item.power_basis
        },

        {
            label: t.pressure,
            value: displayRange(
                item.pressure_min_pa,
                item.pressure_max_pa,
                "Pa"
            )
        },

        {
            label: t.pressureType,
            value: item.pressure_type
        },

        {
            label: t.filterType,
            value: item.filter_type
        },

        {
            label: t.filterDimensions,
            value: filterDimensionText
        },

        {
            label: t.weight,
            value: displayValue(
                item.weight_kg,
                " kg"
            )
        },

        {
            label: t.efficiency,
            value: displayValue(
                item.max_efficiency_pct,
                "%"
            )
        },

        {
            label: t.verifiedDate,
            value: item.verified_date
        },

        {
            label: t.notes,
            value: item.notes
        }

    ];


    const specificationHTML =
        specifications.map(spec => {

            return `
                <div class="spec-item">

                    <span>
                        ${escapeHTML(spec.label)}
                    </span>

                    <strong>
                        ${escapeHTML(
                            displayValue(spec.value)
                        )}
                    </strong>

                </div>
            `;

        }).join("");


    let sourceHTML = "";

    if (item.source_url) {

        try {

            const url = new URL(item.source_url);

            if (
                url.protocol === "https:" ||
                url.protocol === "http:"
            ) {

                sourceHTML = `
                    <p class="source-row"
                       style="margin-top:18px;">

                        <span>
                            ${escapeHTML(t.source)}:
                        </span>

                        <a
                            href="${escapeHTML(url.href)}"
                            target="_blank"
                            rel="noopener noreferrer"
                            style="color:var(--accent);">

                            ${escapeHTML(item.source_url)}

                        </a>

                    </p>
                `;

            }

        } catch (error) {

            console.warn(
                "Invalid manufacturer source URL:",
                item.source_url
            );

        }

    }


    elements.equipmentDetails.innerHTML = `

        <div class="equipment-spec-grid">

            ${specificationHTML}

        </div>

        ${sourceHTML}

    `;

}


/* =========================================
   09. LANGUAGE SWITCHING
========================================= */

function applyLanguage() {

    const t = getSelectedTranslation();

    document.documentElement.lang =
        currentLanguage === "zh"
            ? "zh-Hant"
            : "en";

    elements.languageToggle.textContent =
        currentLanguage === "en"
            ? "中文"
            : "English";


    document.getElementById(
        "pageTitle"
    ).textContent = t.pageTitle;


    document.getElementById(
        "pageDescription"
    ).textContent = t.pageDescription;


    document.getElementById(
        "roomSectionTitle"
    ).textContent = t.roomTitle;


    document.getElementById(
        "equipmentSectionTitle"
    ).textContent = t.equipmentTitle;


    document.getElementById(
        "resultsSectionTitle"
    ).textContent = t.resultsTitle;


    document.getElementById(
        "energySectionTitle"
    ).textContent = t.energyTitle;


    const labelTranslations = {

        roomLength: t.roomLength,

        roomWidth: t.roomWidth,

        roomHeight: t.roomHeight,

        targetACH: t.targetACH,

        manufacturerSelect: t.manufacturer,

        modelSelect: t.model,

        electricityRate: t.energyRate,

        operatingHours: t.operatingHours

    };


    Object.entries(labelTranslations).forEach(
        ([id, labelText]) => {

            const label =
                document.querySelector(
                    `label[for="${id}"]`
                );

            if (label) {

                label.textContent = labelText;

            }

        }
    );


    const resultLabels = [

        t.requiredFFU,

        t.totalAirflow,

        t.actualACH,

        t.fanPower

    ];

    document.querySelectorAll(
        ".result-card > span"
    ).forEach((element, index) => {

        element.textContent =
            resultLabels[index];

    });


    document.querySelector(
        ".calculation-panel h4"
    ).textContent = t.calculationStatus;


    elements.calculateButton.textContent =
        t.calculate;

    elements.calculateButton.disabled = true;


    document.querySelector(
        ".energy-results > div:nth-child(1) span"
    ).textContent = t.dailyEnergy;


    document.querySelector(
        ".energy-results > div:nth-child(2) span"
    ).textContent = t.monthlyCost;


    document.querySelector(
        ".energy-results > div:nth-child(3) span"
    ).textContent = t.annualCost;


    document.querySelector(
        ".footer p"
    ).textContent = t.footer;


    elements.calculationMessage.textContent =
        t.calculationMessage;


    if (elements.manufacturerSelect.value) {

        const manufacturer =
            elements.manufacturerSelect.value;

        const selectedID =
            elements.modelSelect.value;

        loadModels(manufacturer);

        if (selectedID) {

            elements.modelSelect.value =
                selectedID;

        }

    } else {

        loadManufacturers();

    }


    if (selectedEquipment) {

        renderEquipmentDetails(
            selectedEquipment
        );

    } else {

        elements.equipmentDetails.innerHTML = `

            <p class="empty-message">

                ${escapeHTML(t.selectHint)}

            </p>

        `;

    }


    updateAPIStatus(apiStatusMode);

}


/* =========================================
   10. EVENT LISTENERS
========================================= */

elements.manufacturerSelect.addEventListener(
    "change",
    event => {

        const manufacturer =
            event.target.value;

        selectedEquipment = null;

        loadModels(manufacturer);

        const t = getSelectedTranslation();

        elements.equipmentDetails.innerHTML = `

            <p class="empty-message">

                ${escapeHTML(t.selectHint)}

            </p>

        `;

    }
);


elements.modelSelect.addEventListener(
    "change",
    event => {

        const equipmentID =
            event.target.value;

        selectedEquipment =
            equipmentList.find(
                item => item.id === equipmentID
            ) || null;

        if (selectedEquipment) {

            renderEquipmentDetails(
                selectedEquipment
            );

        } else {

            const t = getSelectedTranslation();

            elements.equipmentDetails.innerHTML = `

                <p class="empty-message">

                    ${escapeHTML(t.selectHint)}

                </p>

            `;

        }

    }
);


elements.languageToggle.addEventListener(
    "click",
    () => {

        currentLanguage =
            currentLanguage === "en"
                ? "zh"
                : "en";

        applyLanguage();

    }
);


/* =========================================
   11. INITIALIZE APPLICATION
========================================= */

async function initializeApplication() {

    updateAPIStatus("loading");

    try {

        equipmentList =
            await getEquipment();

        if (equipmentList.length === 0) {

            throw new Error(
                "No FFU equipment records found."
            );

        }

        console.log(
            "FFU Equipment Loaded:",
            equipmentList
        );

        updateAPIStatus("connected");

        loadManufacturers();

        applyLanguage();

        console.log(
            `Successfully loaded ${equipmentList.length} FFU records.`
        );

    } catch (error) {

        console.error(
            "Application Initialization Failed:",
            error
        );

        updateAPIStatus("error");

        const t = getSelectedTranslation();

        elements.equipmentDetails.innerHTML = `

            <p class="empty-message">

                ${escapeHTML(t.apiError)}

            </p>

        `;

        elements.calculationMessage.textContent =
            t.apiError;

    }

}


/* =========================================
   12. START APPLICATION
========================================= */

initializeApplication();