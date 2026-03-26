// utils/diagramFilter.js

/**
 * 图示筛选逻辑工具类（适配数组数据结构）
 */
 function getCurrentMonthInfo() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  
  return {
    year: year,
    month: month,
    yearMonth: `${year}-${month.toString().padStart(2, '0')}`,
    yearMonthCN: `${year}年${month}月`,
    yearMonthShort: `${year}${month.toString().padStart(2, '0')}`
  };
}

/**
 * 判断日期是否属于本月
 * 支持传入多种格式：Date对象、时间戳(毫秒/秒)、日期字符串
 */
function isCurrentMonth(dateStr) {
  if (!dateStr) return false;
  
  const current = getCurrentMonthInfo();
  let timestamp = null;
  const strValue = String(dateStr).trim();
  
  // 1. 处理时间戳（支持毫秒和秒级时间戳）
  if (!isNaN(dateStr) && !isNaN(parseFloat(dateStr))) {
    // 如果是数字或数字字符串
    timestamp = Number(dateStr);
    
    // 如果是秒级时间戳（10位），转换为毫秒
    if (timestamp > 1e9 && timestamp < 1e10) {
      timestamp *= 1000;
    }
    
    const date = new Date(timestamp);
    if (!isNaN(date.getTime())) {
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      return year === current.year && month === current.month;
    }
  }
  
  // 2. 尝试直接解析为Date对象
  const date = new Date(strValue);
  if (!isNaN(date.getTime())) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    return year === current.year && month === current.month;
  }
  
  // 3. 检查各种日期格式
  const formats = [
    /^(\d{4})-(\d{1,2})-(\d{1,2})$/,
    /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/,
    /^(\d{4})-(\d{1,2})$/,
    /^(\d{4})\/(\d{1,2})$/,
    /^(\d{4})年(\d{1,2})月/,
    /^(\d{4})(\d{2})(\d{2})?$/
  ];
  
  for (const pattern of formats) {
    const match = strValue.match(pattern);
    if (match) {
      const year = parseInt(match[1], 10);
      const month = parseInt(match[2], 10);
      return year === current.year && month === current.month;
    }
  }
  
  return false;
}

/**
 * 提取数组字段的文本值
 * 辅助函数，用于从数组字段中提取文本
 */
function extractTextFromArray(fieldData) {
  if (!fieldData) return '';
  
  if (Array.isArray(fieldData) && fieldData.length > 0) {
    const firstItem = fieldData[0];
    if (firstItem && typeof firstItem === 'object') {
      return firstItem.text || firstItem.value || firstItem.label || '';
    }
    return String(firstItem);
  }
  
  if (typeof fieldData === 'object' && fieldData !== null) {
    return fieldData.text || fieldData.value || '';
  }
  
  return String(fieldData);
}

/**
 * 提取数组字段的所有文本值
 * 用于获取字段中所有可能的选项
 */
function extractAllTextFromArray(fieldData) {
  if (!fieldData) return [];
  
  if (Array.isArray(fieldData)) {
    return fieldData.map(item => {
      if (item && typeof item === 'object') {
        return item.text || item.value || item.label || '';
      }
      return String(item);
    }).filter(text => text.trim() !== '');
  }
  
  if (typeof fieldData === 'object' && fieldData !== null) {
    const text = fieldData.text || fieldData.value || '';
    return text ? [text] : [];
  }
  
  const text = String(fieldData);
  return text ? [text] : [];
}

/**
 * 核心筛选逻辑 - 适配数组数据结构
 * 条件1: 力争时间 等于 本月
 * 条件2: 是否属于本月交付 包含 是（注意：这是一个数组结构）
 * 条件3: 项目类型 不包含 通知单
 * 条件4: 项目状态 不是 已暂停
 */
function filterByDiagramConditions(data, options = {}) {
  if (!data || !Array.isArray(data)) {
    return [];
  }
  
  const {
    timeField = '力争时间',
    belongField = '是否属于本月交付',  // 这是数组字段
    typeField = '项目类型',
    statusField = '项目状态',  // 新增：项目状态字段
    
    timeValue = '本月',
    belongValue = '是',           // 要查找的文本值
    typeExcludeValue = '通知单',
    statusExcludeValue = '已暂停',  // 新增：要排除的状态值
    
    enableTimeCondition = true,
    enableBelongCondition = true,
    enableTypeCondition = true,
    enableStatusCondition = true,  // 新增：是否启用状态条件
    
    logic = 'all'
  } = options;
  

  return data.filter(record => {
    const conditions = [];
    
    // 条件1: 力争时间 等于 本月
    if (enableTimeCondition) {
      const timeFieldValue = record[timeField];
      let conditionMet = false;
      
      if (timeFieldValue === '本月' || timeFieldValue === 'current month') {
        conditionMet = true;
      } else {
        conditionMet = isCurrentMonth(timeFieldValue);
      }
      conditions.push(conditionMet);
    }
    
    // 条件2: 是否属于本月交付 包含 是（处理数组结构）
    if (enableBelongCondition) {
      const belongData = record[belongField];
      let conditionMet = false;
      
      if (belongData !== undefined && belongData !== null) {
        // 情况1: 如果是数组结构
        if (Array.isArray(belongData) && belongData.length > 0) {
          // 检查数组中是否有对象的text属性包含"是"
          conditionMet = belongData.some(item => {
            if (item && typeof item === 'object') {
              // 检查item.text是否包含"是"
              const text = item.text || item.value || item.label || '';
              return String(text).includes(belongValue);
            }
            return false;
          });
        } 
        // 情况2: 如果是字符串（兼容旧数据结构）
        else if (typeof belongData === 'string') {
          conditionMet = String(belongData).includes(belongValue);
        }
        // 情况3: 如果是单个对象
        else if (typeof belongData === 'object' && belongData !== null) {
          const text = belongData.text || belongData.value || '';
          conditionMet = String(text).includes(belongValue);
        }
      }
      conditions.push(conditionMet);
    }
    
    // 条件3: 项目类型 不包含 通知单
    if (enableTypeCondition) {
      const typeValue = record[typeField];
      let conditionMet = true;
      
      if (typeValue !== undefined && typeValue !== null) {
        // 处理各种可能的数据类型
        let typeText = '';
        
        if (typeof typeValue === 'string') {
          typeText = typeValue;
        } else if (Array.isArray(typeValue) && typeValue.length > 0) {
          // 如果是数组，取第一个元素的text
          const firstItem = typeValue[0];
          if (firstItem && typeof firstItem === 'object') {
            typeText = firstItem.text || firstItem.value || '';
          } else {
            typeText = String(firstItem);
          }
        } else if (typeof typeValue === 'object') {
          typeText = typeValue.text || typeValue.value || '';
        } else {
          typeText = String(typeValue);
        }
        
        conditionMet = !typeText.includes(typeExcludeValue);
      }
      conditions.push(conditionMet);
    }
    
    // 新增条件4: 项目状态 不是 已暂停
    if (enableStatusCondition) {
      const statusValue = record[statusField];
      let conditionMet = true; // 默认通过
      
      if (statusValue !== undefined && statusValue !== null) {
        // 处理各种可能的数据类型
        let statusText = '';
        
        if (typeof statusValue === 'string') {
          statusText = statusValue;
        } else if (Array.isArray(statusValue) && statusValue.length > 0) {
          // 如果是数组，取第一个元素的text
          const firstItem = statusValue[0];
          if (firstItem && typeof firstItem === 'object') {
            statusText = firstItem.text || firstItem.value || '';
          } else {
            statusText = String(firstItem);
          }
        } else if (typeof statusValue === 'object') {
          statusText = statusValue.text || statusValue.value || '';
        } else {
          statusText = String(statusValue);
        }
        
        // 判断不包含"已暂停"
        conditionMet = !statusText.includes(statusExcludeValue);
      }
      conditions.push(conditionMet);
    }
    
    // 应用逻辑关系
    if (logic === 'all') {
      return conditions.every(cond => cond === true);
    } else if (logic === 'any') {
      return conditions.some(cond => cond === true);
    }
    
    return false;
  });
}

/**
 * 简化的筛选函数
 */
function applyDiagramFilter(data, customOptions = {}) {
  const defaultOptions = {
    timeField: '力争时间',
    belongField: '是否属于本月交付',
    typeField: '项目类型',
    statusField: '项目状态',
    belongValue: '是',
    typeExcludeValue: '通知单',
    statusExcludeValue: '已暂停',
    enableTimeCondition: true,
    enableBelongCondition: true,
    enableTypeCondition: true,
    enableStatusCondition: true,
    logic: 'all'
  };
  
  const options = { ...defaultOptions, ...customOptions };
  return filterByDiagramConditions(data, options);
}

/**
 * 获取筛选条件描述
 */
function getDiagramConditionDescription() {
  return {
    title: "图示筛选条件（四条件版）",
    conditions: [
      {
        field: "力争时间",
        operator: "等于",
        value: "本月",
        description: "力争时间等于本月（动态判断）"
      },
      {
        field: "是否属于本月交付",
        operator: "包含",
        value: "是",
        description: "是否属于本月交付字段包含'是'"
      },
      {
        field: "项目类型",
        operator: "不包含",
        value: "通知单",
        description: "项目类型字段不包含'通知单'"
      },
      {
        field: "项目状态",
        operator: "不等于",
        value: "已暂停",
        description: "项目状态字段不等于'已暂停'"
      }
    ],
    logic: "符合以下所有条件"
  };
}

/**
 * 调试函数：查看数据结构
 */
function debugDataStructure(data, sampleCount = 3) {
  if (!data || !Array.isArray(data) || data.length === 0) {
    console.log('没有数据可分析');
    return;
  }
  
  console.log('=== 数据结构分析 ===');
  console.log(`总记录数: ${data.length}`);
  
  // 分析字段结构
  const sample = data[0];
  console.log('第一条记录结构:');
  for (const key in sample) {
    const value = sample[key];
    console.log(`  ${key}: ${typeof value}`, value);
    
    if (key.includes('产品线') || key.includes('产品') || key.includes('线')) {
      console.log(`  [${key}] 可能是产品线字段:`);
      if (Array.isArray(value)) {
        console.log(`    是数组，长度: ${value.length}`);
        if (value.length > 0) {
          console.log(`    第一个元素:`, value[0]);
        }
      }
    }
  }
  
  // 显示前几条记录的关键字段
  console.log(`\n前${Math.min(sampleCount, data.length)}条记录的关键字段:`);
  for (let i = 0; i < Math.min(sampleCount, data.length); i++) {
    const record = data[i];
    console.log(`  记录${i}:`);
    console.log(`    力争时间:`, record['力争时间']);
    console.log(`    是否属于本月交付:`, record['是否属于本月交付']);
    console.log(`    项目类型:`, record['项目类型']);
    console.log(`    项目状态:`, record['项目状态']);
    // 查找可能的产线字段
    for (const key in record) {
      if (key.includes('产品线') || key.includes('产品') || key.includes('线')) {
        console.log(`    ${key}:`, record[key]);
      }
    }
  }
}

/**
 * 统计筛选结果
 */
function getFilterStats(data, filteredData) {
  const total = data ? data.length : 0;
  const filtered = filteredData ? filteredData.length : 0;
  
  return {
    total: total,
    filtered: filtered,
    percentage: total > 0 ? ((filtered / total) * 100).toFixed(1) : 0,
    reduction: total - filtered
  };
}

/**
 * 筛选特定产品线的数据（专为数组字段设计）
 * @param {Array} data - 原始数据
 * @param {string|Array} productLine - 产品线值或值数组
 * @param {string} productLineField - 产品线字段名，默认为'产品线'
 * @param {string} matchMode - 匹配模式: 'exact'(精确), 'contains'(包含), 'any'(任一元素匹配)
 * @returns {Array} 筛选后的数据
 */
function filterByProductLine(data, productLine, options = {}) {
  if (!data || !Array.isArray(data)) {
    return [];
  }
  
  const {
    productLineField = '产品线',
    matchMode = 'contains' // 'exact': 精确匹配, 'contains': 包含匹配, 'any': 任一元素匹配
  } = options;
  
  // 确保productLine是数组形式
  const targetProductLines = Array.isArray(productLine) ? productLine : [productLine];
  
  return data.filter(record => {
    const productLineData = record[productLineField];
    
    if (productLineData === undefined || productLineData === null) {
      return false;
    }
    
    // 提取产品线字段的所有文本值
    const productLineTexts = extractAllTextFromArray(productLineData);
    
    if (productLineTexts.length === 0) {
      return false;
    }
    
    // 根据匹配模式进行判断
    switch (matchMode) {
      case 'exact':
        // 精确匹配：数组中的文本值必须完全等于目标产品线
        return productLineTexts.some(text => 
          targetProductLines.some(target => text === target)
        );
        
      case 'contains':
        // 包含匹配：数组中的文本值包含目标产品线字符串
        return productLineTexts.some(text => 
          targetProductLines.some(target => text.includes(target))
        );
        
      case 'any':
        // 任一匹配：只要数组中有任一元素，就返回true
        return productLineTexts.length > 0;
        
      default:
        // 默认精确匹配
        return productLineTexts.some(text => 
          targetProductLines.some(target => text === target)
        );
    }
  });
}

/**
 * 先应用产品线筛选，再应用图示条件筛选
 * @param {Array} data - 原始数据
 * @param {string|Array} productLine - 产品线值
 * @param {Object} filterOptions - 图示筛选条件选项
 * @param {Object} productLineOptions - 产品线筛选选项
 * @returns {Array} 筛选后的数据
 */
function filterByProductLineAndDiagramConditions(data, productLine, filterOptions = {}, productLineOptions = {}) {
  if (!data || !Array.isArray(data)) {
    return [];
  }
  
  // 1. 先筛选产品线
  const productLineFiltered = filterByProductLine(data, productLine, productLineOptions);
  
  // 2. 再应用图示条件筛选
  return filterByDiagramConditions(productLineFiltered, filterOptions);
}

/**
 * 获取所有不重复的产品线列表
 * @param {Array} data - 原始数据
 * @param {string} productLineField - 产品线字段名，默认为'产品线'
 * @returns {Array} 不重复的产品线列表
 */
function getUniqueProductLines(data, productLineField = '产品线') {
  if (!data || !Array.isArray(data)) {
    return [];
  }
  
  const productLineSet = new Set();
  
  data.forEach(record => {
    const productLineData = record[productLineField];
    
    if (productLineData !== undefined && productLineData !== null) {
      const productLineTexts = extractAllTextFromArray(productLineData);
      
      productLineTexts.forEach(text => {
        if (text.trim() !== '') {
          productLineSet.add(text.trim());
        }
      });
    }
  });
  
  return Array.from(productLineSet).sort();
}

/**
 * 统计各产品线的数据量
 * @param {Array} data - 原始数据
 * @param {string} productLineField - 产品线字段名，默认为'产品线'
 * @returns {Object} 产品线统计结果
 */
function getProductLineStats(data, productLineField = '产品线') {
  if (!data || !Array.isArray(data)) {
    return {};
  }
  
  const stats = {};
  
  data.forEach(record => {
    const productLineData = record[productLineField];
    
    if (productLineData !== undefined && productLineData !== null) {
      const productLineTexts = extractAllTextFromArray(productLineData);
      
      productLineTexts.forEach(text => {
        const trimmedText = text.trim();
        if (trimmedText !== '') {
          if (!stats[trimmedText]) {
            stats[trimmedText] = 0;
          }
          stats[trimmedText]++;
        }
      });
    } else {
      // 统计没有产品线的记录
      if (!stats['未指定产品线']) {
        stats['未指定产品线'] = 0;
      }
      stats['未指定产品线']++;
    }
  });
  
  return stats;
}

/**
 * 简化的产品线筛选函数
 */
function applyProductLineFilter(data, productLine, customOptions = {}) {
  const defaultOptions = {
    productLineField: '产品线',
    matchMode: 'exact'
  };
  
  const options = { ...defaultOptions, ...customOptions };
  return filterByProductLine(data, productLine, options);
}

/**
 * 组合筛选函数
 */
function applyCombinedFilter(data, productLine, diagramOptions = {}, productLineOptions = {}) {
  return filterByProductLineAndDiagramConditions(
    data, 
    productLine, 
    diagramOptions, 
    productLineOptions
  );
}

/**
 * 分析产品线数组的结构
 * @param {Array} data - 原始数据
 * @param {string} productLineField - 产品线字段名
 * @returns {Object} 产品线数组结构分析
 */
function analyzeProductLineArrayStructure(data, productLineField = '产品线') {
  if (!data || !Array.isArray(data)) {
    return {
      hasField: false,
      isArray: false,
      arrayLengths: [],
      sampleItems: [],
      elementTypes: []
    };
  }
  
  const stats = {
    hasField: false,
    isArray: false,
    arrayLengths: [],
    sampleItems: [],
    elementTypes: [],
    totalRecords: data.length,
    recordsWithField: 0,
    recordsWithArray: 0
  };
  
  data.forEach(record => {
    const productLineData = record[productLineField];
    
    if (productLineData !== undefined && productLineData !== null) {
      stats.recordsWithField++;
      stats.hasField = true;
      
      if (Array.isArray(productLineData)) {
        stats.recordsWithArray++;
        stats.isArray = true;
        
        // 记录数组长度
        stats.arrayLengths.push(productLineData.length);
        
        // 采样前几个元素
        if (stats.sampleItems.length < 3 && productLineData.length > 0) {
          stats.sampleItems.push(productLineData.slice(0, Math.min(3, productLineData.length)));
        }
        
        // 分析元素类型
        if (productLineData.length > 0) {
          const firstItem = productLineData[0];
          const type = typeof firstItem;
          
          if (!stats.elementTypes.includes(type)) {
            stats.elementTypes.push(type);
          }
        }
      }
    }
  });
  
  // 计算平均数组长度
  if (stats.arrayLengths.length > 0) {
    const sum = stats.arrayLengths.reduce((a, b) => a + b, 0);
    stats.averageArrayLength = (sum / stats.arrayLengths.length).toFixed(2);
  }
  
  return stats;
}

/**
 * 获取产品线组合统计
 * @param {Array} data - 原始数据
 * @param {string} productLineField - 产品线字段名
 * @returns {Object} 产品线组合统计
 */
function getProductLineCombinationStats(data, productLineField = '产品线') {
  if (!data || !Array.isArray(data)) {
    return {};
  }
  
  const combinationStats = {};
  
  data.forEach(record => {
    const productLineData = record[productLineField];
    
    if (productLineData !== undefined && productLineData !== null) {
      const productLineTexts = extractAllTextFromArray(productLineData);
      
      if (productLineTexts.length > 0) {
        // 对产品线数组进行排序，确保相同的组合被视为相同
        const sortedTexts = [...productLineTexts].sort();
        const combinationKey = sortedTexts.join('+');
        
        if (!combinationStats[combinationKey]) {
          combinationStats[combinationKey] = {
            count: 0,
            items: sortedTexts
          };
        }
        combinationStats[combinationKey].count++;
      }
    }
  });
  
  return combinationStats;
}

/**
 * 筛选包含特定产品线组合的数据
 * @param {Array} data - 原始数据
 * @param {Array} productLines - 产品线数组
 * @param {Object} options - 配置选项
 * @returns {Array} 筛选后的数据
 */
function filterByProductLineCombination(data, productLines, options = {}) {
  if (!data || !Array.isArray(data) || !Array.isArray(productLines)) {
    return [];
  }
  
  const {
    productLineField = '产品线',
    matchMode = 'all' // 'all': 包含所有, 'any': 包含任一, 'exact': 完全匹配
  } = options;
  
  return data.filter(record => {
    const productLineData = record[productLineField];
    
    if (productLineData === undefined || productLineData === null) {
      return false;
    }
    
    const productLineTexts = extractAllTextFromArray(productLineData);
    
    if (productLineTexts.length === 0) {
      return false;
    }
    
    switch (matchMode) {
      case 'all':
        // 必须包含所有指定的产品线
        return productLines.every(target => 
          productLineTexts.some(text => text === target)
        );
        
      case 'any':
        // 包含任一指定的产品线
        return productLines.some(target => 
          productLineTexts.some(text => text === target)
        );
        
      case 'exact':
        // 完全匹配（数组内容和顺序都必须一致）
        if (productLineTexts.length !== productLines.length) {
          return false;
        }
        return productLineTexts.every((text, index) => text === productLines[index]);
        
      default:
        return productLines.every(target => 
          productLineTexts.some(text => text === target)
        );
    }
  });
}

// 导出
module.exports = {
  // 原有函数
  filterByDiagramConditions: filterByDiagramConditions,
  applyDiagramFilter: applyDiagramFilter,
  extractTextFromArray: extractTextFromArray,
  extractAllTextFromArray: extractAllTextFromArray,
  debugDataStructure: debugDataStructure,
  getDiagramConditionDescription: getDiagramConditionDescription,
  getFilterStats: getFilterStats,
  isCurrentMonth: isCurrentMonth,
  
  // 产品线相关函数
  filterByProductLine: filterByProductLine,
  filterByProductLineAndDiagramConditions: filterByProductLineAndDiagramConditions,
  getUniqueProductLines: getUniqueProductLines,
  getProductLineStats: getProductLineStats,
  applyProductLineFilter: applyProductLineFilter,
  applyCombinedFilter: applyCombinedFilter,
  analyzeProductLineArrayStructure: analyzeProductLineArrayStructure,
  getProductLineCombinationStats: getProductLineCombinationStats,
  filterByProductLineCombination: filterByProductLineCombination
};