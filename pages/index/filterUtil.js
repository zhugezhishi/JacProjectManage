// filterUtils.js - 飞书小程序数据筛选工具类（支持数组字段）

/**
 * 基础筛选：按指定字段（支持数组）包含关键词筛选
 * @param {Array} data - 原始数据数组
 * @param {String} field - 筛选字段名
 * @param {String} keyword - 筛选关键词
 * @param {Boolean} caseSensitive - 是否区分大小写，默认false
 * @returns {Array} 筛选后的数据
 */
 export function filterByKeyword(data, field, keyword, caseSensitive = false) {
  if (!data || !Array.isArray(data)) {
    console.error('filterByKeyword: 数据必须是数组');
    return [];
  }
  
  if (!keyword || keyword.trim() === '') {
    return [...data]; // 返回副本，避免直接修改原数据
  }
  
  const searchKeyword = caseSensitive ? keyword : keyword.toLowerCase();
  
  return data.filter(item => {
    if (!item || typeof item !== 'object') return false;
    
    const fieldValue = item[field];
    
    // 如果字段值是数组
    if (Array.isArray(fieldValue)) {
      // 检查数组中是否有任何一个元素包含关键词
      return fieldValue.some(element => {
        if (element === undefined || element === null) return false;
        
        const strValue = String(element);
        const compareValue = caseSensitive ? strValue : strValue.toLowerCase();
        return compareValue.includes(searchKeyword);
      });
    }
    // 如果字段值是字符串或其他类型
    else if (fieldValue !== undefined && fieldValue !== null) {
      const strValue = String(fieldValue);
      const compareValue = caseSensitive ? strValue : strValue.toLowerCase();
      return compareValue.includes(searchKeyword);
    }
    
    return false;
  });
}

/**
 * 多条件组合筛选（支持数组字段）
 * @param {Array} data - 原始数据数组
 * @param {Array} conditions - 筛选条件数组
 *  格式: [{field: '字段名', operator: '操作符', value: '值', caseSensitive: false}]
 *  支持的operator: 'contains', 'equals', 'notEquals', 'startsWith', 'endsWith', 'anyContains'
 * @returns {Array} 筛选后的数据
 */
export function multiConditionFilter(data, conditions) {
  if (!data || !Array.isArray(data)) {
    console.error('multiConditionFilter: 数据必须是数组');
    return [];
  }
  
  if (!conditions || !Array.isArray(conditions) || conditions.length === 0) {
    return [...data];
  }
  
  return data.filter(item => {
    if (!item || typeof item !== 'object') return false;
    
    // 所有条件都必须满足 (AND 逻辑)
    return conditions.every(condition => {
      const { field, operator, value, caseSensitive = false } = condition;
      
      if (value === undefined || value === null || value === '') {
        return true; // 空值条件视为通过
      }
      
      const itemValue = item[field];
      
      // 处理数组类型的字段值
      if (Array.isArray(itemValue)) {
        if (itemValue.length === 0) return false; // 空数组不匹配任何条件
        
        const strConditionValue = String(value);
        const compareCondition = caseSensitive ? strConditionValue : strConditionValue.toLowerCase();
        
        // 检查数组中是否有元素满足条件
        return itemValue.some(element => {
          if (element === undefined || element === null) return false;
          
          const strElement = element.text;
          if(element.text === undefined || element.text === null){
            const strItemValue = String(itemValue);
            const strConditionValue = String(value);
            
            const compareItem = caseSensitive ? strItemValue : strItemValue.toLowerCase();
            const compareCondition = caseSensitive ? strConditionValue : strConditionValue.toLowerCase();
            
            switch (operator) {
              case 'nocontains':
                return !compareItem.includes(compareCondition);
              case 'contains': // 包含
                return compareItem.includes(compareCondition);
              case 'equals': // 等于
                return compareItem === compareCondition;
              case 'notEquals': // 不等于
                return compareItem !== compareCondition;
              case 'startsWith': // 以...开头
                return compareItem.startsWith(compareCondition);
              case 'endsWith': // 以...结尾
                return compareItem.endsWith(compareCondition);
              case 'greaterThan': // 大于（数值比较）
                return Number(itemValue) > Number(value);
              case 'lessThan': // 小于（数值比较）
                return Number(itemValue) < Number(value);
              default:
                console.warn(`不支持的运算符: ${operator}`);
                return true;
            }
          }
      
          const compareElement = caseSensitive ? strElement : strElement.toLowerCase();
          
          switch (operator) {
            case 'nocontains':
              return !compareElement.includes(compareCondition);
            case 'contains': // 数组元素包含关键词
            case 'anyContains': // 同contains，更明确的命名
              return compareElement.includes(compareCondition);
            case 'equals': // 数组元素等于特定值
              return compareElement === compareCondition;
            case 'notEquals': // 数组中所有元素都不等于特定值
              return !itemValue.some(elem => 
                (caseSensitive ? String(elem) : String(elem).toLowerCase()) === compareCondition
              );
            case 'startsWith': // 数组元素以...开头
              return compareElement.startsWith(compareCondition);
            case 'endsWith': // 数组元素以...结尾
              return compareElement.endsWith(compareCondition);
            case 'includesAll': // 数组包含所有指定值（如果value是数组）
              if (!Array.isArray(value)) return false;
              return value.every(val => 
                itemValue.some(elem => 
                  (caseSensitive ? String(elem) : String(elem).toLowerCase()) === 
                  (caseSensitive ? String(val) : String(val).toLowerCase())
                )
              );
            case 'includesAny': // 数组包含任意指定值（如果value是数组）
              if (!Array.isArray(value)) return false;
              return value.some(val => 
                itemValue.some(elem => 
                  (caseSensitive ? String(elem) : String(elem).toLowerCase()) === 
                  (caseSensitive ? String(val) : String(val).toLowerCase())
                )
              );
            default:
              console.warn(`不支持的运算符: ${operator}`);
              return true;
          }
        });
      }
      // 处理非数组字段值
      else if (itemValue !== undefined && itemValue !== null) {
        const strItemValue = String(itemValue);
        const strConditionValue = String(value);
        
        const compareItem = caseSensitive ? strItemValue : strItemValue.toLowerCase();
        const compareCondition = caseSensitive ? strConditionValue : strConditionValue.toLowerCase();
        
        switch (operator) {
          case 'nocontains':
            return !compareItem.includes(compareCondition);
          case 'contains': // 包含
            return compareItem.includes(compareCondition);
          case 'equals': // 等于
            return compareItem === compareCondition;
          case 'notEquals': // 不等于
            return compareItem !== compareCondition;
          case 'startsWith': // 以...开头
            return compareItem.startsWith(compareCondition);
          case 'endsWith': // 以...结尾
            return compareItem.endsWith(compareCondition);
          case 'greaterThan': // 大于（数值比较）
            return Number(itemValue) > Number(value);
          case 'lessThan': // 小于（数值比较）
            return Number(itemValue) < Number(value);
          default:
            console.warn(`不支持的运算符: ${operator}`);
            return true;
        }
      }
      
      return false; // 字段不存在或为null/undefined
    });
  });
}

/**
 * 需求说明数组包含关键词的专用筛选
 * @param {Array} data - 原始数据数组
 * @param {String} keyword - 关键词
 * @returns {Array} 筛选后的数据
 */
export function filterRequirementsByDescription(data, keyword) {
  return filterByKeyword(data, '需求说明', keyword, false);
}

/**
 * 数组字段包含任意一个关键词的筛选
 * @param {Array} data - 原始数据数组
 * @param {String} field - 字段名
 * @param {Array|String} keywords - 关键词（字符串或数组）
 * @param {Boolean} caseSensitive - 是否区分大小写
 * @returns {Array} 筛选后的数据
 */
export function filterArrayByAnyKeyword(data, field, keywords, caseSensitive = false) {
  if (!data || !Array.isArray(data)) return [];
  
  // 将关键词统一转为数组
  const keywordArray = Array.isArray(keywords) ? keywords : [keywords];
  
  if (keywordArray.length === 0) {
    return [...data];
  }
  
  return data.filter(item => {
    if (!item || typeof item !== 'object') return false;
    
    const fieldValue = item[field];
    if (!Array.isArray(fieldValue)) return false;
    
    // 检查字段数组中的每个元素是否包含任意一个关键词
    return fieldValue.some(element => {
      if (element === undefined || element === null) return false;
      
      const strElement = caseSensitive ? String(element) : String(element).toLowerCase();
      
      return keywordArray.some(keyword => {
        if (!keyword) return false;
        const compareKeyword = caseSensitive ? String(keyword) : String(keyword).toLowerCase();
        return strElement.includes(compareKeyword);
      });
    });
  });
}

/**
 * 数组字段包含所有关键词的筛选
 * @param {Array} data - 原始数据数组
 * @param {String} field - 字段名
 * @param {Array} keywords - 关键词数组
 * @param {Boolean} caseSensitive - 是否区分大小写
 * @returns {Array} 筛选后的数据
 */
export function filterArrayByAllKeywords(data, field, keywords, caseSensitive = false) {
  if (!data || !Array.isArray(data)) return [];
  if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
    return [...data];
  }
  
  return data.filter(item => {
    if (!item || typeof item !== 'object') return false;
    
    const fieldValue = item[field];
    if (!Array.isArray(fieldValue)) return false;
    
    // 将字段数组元素转为字符串（用于比较）
    const fieldStrings = fieldValue.map(element => 
      caseSensitive ? String(element) : String(element).toLowerCase()
    );
    
    // 检查是否包含所有关键词
    return keywords.every(keyword => {
      if (!keyword) return true; // 空关键词视为匹配
      
      const compareKeyword = caseSensitive ? String(keyword) : String(keyword).toLowerCase();
      
      return fieldStrings.some(fieldStr => fieldStr.includes(compareKeyword));
    });
  });
}