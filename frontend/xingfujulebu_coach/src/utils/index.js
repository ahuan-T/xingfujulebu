/*
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-05-30 16:05:20
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-08-20 10:39:32
 * @FilePath: /xingfujulebu_coach/src/utils/index.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import Area from './area'

// ==================== 工具函数 ====================

/**
 * 检查API是否可用
 * @param {string} apiName API名称，如 'uni.chooseFile'
 * @param {Object} context 上下文对象，如 uni
 * @param {string} method 方法名，如 'chooseFile'
 * @returns {boolean} 是否可用
 */
function isApiAvailable(context, method) {
  return typeof context !== 'undefined' && context && typeof context[method] === 'function';
}

/**
 * 安全的API调用，带降级处理
 * @param {Object} context 上下文对象，如 uni
 * @param {string} method 方法名，如 'chooseFile'
 * @param {Object} options 调用参数
 * @param {Function} resolve Promise resolve
 * @param {Function} reject Promise reject
 * @param {string} fallbackMethod 降级方法名，如 'chooseImage'
 * @param {Object} fallbackOptions 降级方法参数
 */
function safeApiCall(context, method, options, resolve, reject, fallbackMethod = null, fallbackOptions = null) {
  if (isApiAvailable(context, method)) {
    context[method]({
      ...options,
      success: resolve,
      fail: reject
    });
  } else if (fallbackMethod && isApiAvailable(context, fallbackMethod)) {
    console.warn(`${method} 不可用，降级到 ${fallbackMethod}`);
    context[fallbackMethod]({
      ...fallbackOptions,
      success: resolve,
      fail: reject
    });
  } else {
    // 如果连降级方法都不可用，尝试使用plus.gallery.pick作为最后的降级方案
    if (typeof plus !== 'undefined' && plus.gallery && typeof plus.gallery.pick === 'function') {
      console.warn(`${fallbackMethod} 也不可用，尝试使用 plus.gallery.pick`);
      plus.gallery.pick(
        (path) => {
          resolve({
            tempFilePaths: Array.isArray(path) ? path : [path],
            tempFiles: Array.isArray(path) ? path.map(p => ({ path: p })) : [{ path }]
          });
        },
        (error) => {
          reject(error);
        },
        {
          filter: 'image',
          multiple: options.count > 1,
          maximum: options.count || 1,
          system: true
        }
      );
    } else {
      // 最后的降级方案：返回一个模拟的文件选择结果
      console.warn('所有文件选择API都不可用，返回模拟结果');
      const mockResult = {
        tempFilePaths: [],
        tempFiles: []
      };
      
      // 显示提示信息
      if (typeof uni !== 'undefined' && uni.showModal) {
        uni.showModal({
          title: '提示',
          content: '当前环境不支持文件选择功能，请使用其他方式上传文件',
          showCancel: false,
          success: () => {
            resolve(mockResult);
          }
        });
      } else {
        resolve(mockResult);
      }
    }
  }
}

// 分转元，保留2位小数
export function formatFenToYuan(fen) {
  if (fen === undefined || fen === null) return '0.00';
  return (fen / 100).toFixed(2);
}

// 格式化金额，添加千分位分隔符
export function formatMoney(amount, decimal = 2) {
  if (amount === undefined || amount === null) return '0.00';

  // 转为数字并保留指定小数位
  let num = parseFloat(amount);
  if (isNaN(num)) return '0.00';

  // 保留小数位
  num = num.toFixed(decimal);

  // 添加千分位分隔符
  const parts = num.toString().split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return parts.join('.');
}

// 根据行政区划 code 获取名称
export function getAreaNameByCode(code) {
  if (!code) return '';
  // 1. 先查省份
  if (Area.provinces && Area.provinces[code]) return Area.provinces[code];
  // 2. 查城市
  if (Area.cities && Area.cities[code]) return Area.cities[code];
  // 3. 查区县
  if (Area.counties && Area.counties[code]) return Area.counties[code];
  // 4. 查 areas（有些数据结构用 areas 存区县）
  if (Area.areas && Area.areas[code]) return Area.areas[code];
  return '';
}

// 根据地名获取对应行政区划 code
// type: 1=省, 2=市, 3=区/县, 4=areas
export function getAreaCodeByName(name, type = 1) {
  if (!name) return '';
  let dict = null;
  if (type === 1) {
    dict = Area.provinces;
  } else if (type === 2) {
    dict = Area.cities;
  } else if (type === 3) {
    dict = Area.counties;
  } else if (type === 4) {
    dict = Area.areas;
  }
  if (!dict) return '';
  for (const [code, n] of Object.entries(dict)) {
    if (n === name) return code;
  }
  return '';
}

// ==================== 文件选择和上传相关方法 ====================

/**
 * 选择图片
 * @param {Object} options 配置选项
 * @param {number} options.count 最多可以选择的图片张数，默认9张
 * @param {string} options.sourceType 选择图片的来源，默认['album', 'camera']
 * @param {number} options.sizeType 所选的图片的尺寸，默认['original', 'compressed']
 * @param {number} options.maxWidth 最大宽度
 * @param {number} options.maxHeight 最大高度
 * @returns {Promise} 返回选择的图片信息
 */
export function chooseImage(options = {}) {
  return new Promise((resolve, reject) => {
    const defaultOptions = {
      count: 9,
      sourceType: ['album', 'camera'],
      sizeType: ['original', 'compressed'],
      maxWidth: 1920,
      maxHeight: 1080
    };
    
    const finalOptions = { ...defaultOptions, ...options };
    
    if (typeof plus !== 'undefined' && plus.gallery) {
      // 使用 plus.gallery.pick 选择图片
      plus.gallery.pick(
        (path) => {
          resolve({
            tempFilePaths: Array.isArray(path) ? path : [path],
            tempFiles: Array.isArray(path) ? path.map(p => ({ path: p })) : [{ path }]
          });
        },
        (error) => {
          reject(error);
        },
        {
          filter: 'image',
          multiple: finalOptions.count > 1,
          maximum: finalOptions.count,
          system: true
        }
      );
    } else {
      // 降级到 uni.chooseImage
      safeApiCall(
        uni, 
        'chooseImage', 
        finalOptions, 
        resolve, 
        reject, 
        null, 
        null
      );
    }
  });
}

/**
 * 选择文件（支持苹果和安卓）
 * @param {Object} options 配置选项
 * @param {string} options.type 文件类型，默认'all'
 * @param {number} options.count 最多可以选择的文件个数，默认1个
 * @returns {Promise} 返回选择的文件信息
 */
export function chooseFile(options = {}) {
  return new Promise((resolve, reject) => {
    const defaultOptions = {
      type: 'all',
      count: 1
    };
    
    const finalOptions = { ...defaultOptions, ...options };
    
    // 首先尝试使用uni.chooseImage作为最通用的方案
    if (typeof uni !== 'undefined' && typeof uni.chooseImage === 'function') {
      console.log('使用 uni.chooseImage 选择文件');
      uni.chooseImage({
        count: finalOptions.count,
        sourceType: ['album'],
        success: resolve,
        fail: reject
      });
      return;
    }
    
    // 检查是否在App环境
    if (typeof plus !== 'undefined') {
      // App环境，使用plus API
      if (plus.os.name.toLowerCase() === 'android') {
        // 安卓平台
        chooseFileAndroid(finalOptions, resolve, reject);
      } else if (plus.os.name.toLowerCase() === 'ios') {
        // iOS平台
        chooseFileIOS(finalOptions, resolve, reject);
      } else {
        // 其他平台尝试使用plus.gallery.pick
        if (plus.gallery && typeof plus.gallery.pick === 'function') {
          plus.gallery.pick(
            (path) => {
              resolve({
                tempFilePaths: Array.isArray(path) ? path : [path],
                tempFiles: Array.isArray(path) ? path.map(p => ({ path: p })) : [{ path }]
              });
            },
            (error) => {
              reject(error);
            },
            {
              filter: 'image',
              multiple: finalOptions.count > 1,
              maximum: finalOptions.count,
              system: true
            }
          );
        } else {
          reject(new Error('当前环境不支持文件选择功能'));
        }
      }
    } else {
      // 非App环境，显示提示
      if (typeof uni !== 'undefined' && uni.showModal) {
        uni.showModal({
          title: '提示',
          content: '当前环境不支持文件选择功能，请使用其他方式上传文件',
          showCancel: false,
          success: () => {
            resolve({
              tempFilePaths: [],
              tempFiles: []
            });
          }
        });
      } else {
        reject(new Error('当前环境不支持文件选择功能'));
      }
    }
  });
}

/**
 * 安卓平台选择文件
 * @param {Object} options 配置选项
 * @param {Function} resolve Promise resolve
 * @param {Function} reject Promise reject
 */
function chooseFileAndroid(options, resolve, reject) {
  try {
    // 获取主Activity
    const main = plus.android.runtimeMainActivity();
    const Intent = plus.android.importClass('android.content.Intent');
    
    // 创建文件选择Intent
    const intent = new Intent(Intent.ACTION_GET_CONTENT);
    intent.setType('*/*');
    intent.addCategory(Intent.CATEGORY_OPENABLE);
    
    // 设置多选
    if (options.count > 1) {
      intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
    }
    
    // 启动文件选择器
    main.startActivityForResult(intent, 1001);
    
    // 监听选择结果
    const handleActivityResult = (requestCode, resultCode, data) => {
      if (requestCode === 1001 && resultCode === main.RESULT_OK) {
        try {
          const uris = [];
          if (data.getClipData()) {
            // 多选文件
            const clipData = data.getClipData();
            for (let i = 0; i < clipData.getItemCount(); i++) {
              const item = clipData.getItemAt(i);
              const uri = item.getUri();
              uris.push(uri.toString());
            }
          } else {
            // 单选文件
            const uri = data.getData();
            uris.push(uri.toString());
          }
          
          // 转换为文件路径
          const filePaths = uris.map(uri => {
            return getFilePathFromUri(uri);
          });
          
          resolve({
            tempFilePaths: filePaths,
            tempFiles: filePaths.map(path => ({ path }))
          });
        } catch (error) {
          reject(error);
        }
      } else {
        reject(new Error('用户取消选择'));
      }
    };
    
    // 使用正确的方式监听Activity结果
    if (typeof plus.android.setActivityResultHandler === 'function') {
      plus.android.setActivityResultHandler(main, handleActivityResult);
    } else {
      // 降级处理：直接使用uni.chooseImage
      console.warn('plus.android.setActivityResultHandler 不可用，使用 uni.chooseImage');
      if (typeof uni !== 'undefined' && typeof uni.chooseImage === 'function') {
        uni.chooseImage({
          count: options.count || 1,
          sourceType: ['album'],
          success: resolve,
          fail: reject
        });
      } else {
        reject(new Error('当前环境不支持文件选择功能'));
      }
    }
  } catch (error) {
    console.error('安卓文件选择失败:', error);
    // 降级处理：直接使用uni.chooseImage
    if (typeof uni !== 'undefined' && typeof uni.chooseImage === 'function') {
      uni.chooseImage({
        count: options.count || 1,
        sourceType: ['album'],
        success: resolve,
        fail: reject
      });
    } else {
      reject(new Error('当前环境不支持文件选择功能'));
    }
  }
}

/**
 * iOS平台选择文件
 * @param {Object} options 配置选项
 * @param {Function} resolve Promise resolve
 * @param {Function} reject Promise reject
 */
function chooseFileIOS(options, resolve, reject) {
  try {
    // iOS使用UIDocumentPickerViewController
    const UIDocumentPickerViewController = plus.ios.importClass('UIDocumentPickerViewController');
    const UIDocumentBrowserViewController = plus.ios.importClass('UIDocumentBrowserViewController');
    
    // 创建文档选择器
    const documentPicker = new UIDocumentPickerViewController();
    documentPicker.setAllowsMultipleSelection(options.count > 1);
    documentPicker.setDocumentTypes(['public.data']); // 支持所有文件类型
    
    // 设置代理
    const delegate = plus.ios.implements('UIDocumentPickerDelegate', {
      'documentPicker:didPickDocumentsAtURLs:': (picker, urls) => {
        try {
          const filePaths = [];
          const count = urls.count();
          
          for (let i = 0; i < count; i++) {
            const url = urls.objectAtIndex(i);
            const path = url.path();
            filePaths.push(path);
          }
          
          resolve({
            tempFilePaths: filePaths,
            tempFiles: filePaths.map(path => ({ path }))
          });
        } catch (error) {
          reject(error);
        }
        
        // 清理
        plus.ios.deleteObject(documentPicker);
        plus.ios.deleteObject(delegate);
      },
      'documentPickerWasCancelled:': (picker) => {
        reject(new Error('用户取消选择'));
        
        // 清理
        plus.ios.deleteObject(documentPicker);
        plus.ios.deleteObject(delegate);
      }
    });
    
    documentPicker.setDelegate(delegate);
    
    // 获取当前控制器并显示
    const currentVC = plus.ios.invoke(plus.ios.newObject('UIApplication'), 'sharedApplication');
    const keyWindow = plus.ios.invoke(currentVC, 'keyWindow');
    const rootVC = plus.ios.invoke(keyWindow, 'rootViewController');
    
    plus.ios.invoke(rootVC, 'presentViewController:animated:completion:', documentPicker, true, null);
    
  } catch (error) {
    reject(error);
  }
}

/**
 * 从URI获取文件路径
 * @param {string} uri 文件URI
 * @returns {string} 文件路径
 */
function getFilePathFromUri(uri) {
  try {
    if (uri.startsWith('content://')) {
      // content:// URI，需要解析
      if (typeof plus !== 'undefined' && plus.android && plus.android.invoke && plus.android.newObject) {
        try {
          const cursor = plus.android.invoke(plus.android.newObject('android.content.ContentResolver'), 'query', 
            plus.android.newObject('android.net.Uri', 'parse', uri), 
            ['_data'], null, null, null);
          
          if (cursor && cursor.moveToFirst()) {
            const columnIndex = cursor.getColumnIndex('_data');
            const path = cursor.getString(columnIndex);
            cursor.close();
            return path;
          }
        } catch (e) {
          console.warn('解析content URI失败，使用原始URI:', e);
        }
      }
    } else if (uri.startsWith('file://')) {
      // file:// URI，直接提取路径
      return uri.replace('file://', '');
    }
    
    return uri;
  } catch (error) {
    console.error('解析文件路径失败:', error);
    return uri;
  }
}

/**
 * 选择文档（专门用于文档选择，支持苹果和安卓）
 * @param {Object} options 配置选项
 * @param {number} options.count 最多可以选择的文件个数，默认1个
 * @param {Array} options.extensionFilter 文件扩展名过滤，如['pdf', 'doc', 'docx']
 * @returns {Promise} 返回选择的文件信息
 */
export function chooseDocument(options = {}) {
  return new Promise((resolve, reject) => {
    const defaultOptions = {
      count: 1,
      extensionFilter: []
    };
    
    const finalOptions = { ...defaultOptions, ...options };
    
    // 首先尝试使用uni.chooseImage作为最通用的方案
    if (typeof uni !== 'undefined' && typeof uni.chooseImage === 'function') {
      console.log('使用 uni.chooseImage 选择文档');
      uni.chooseImage({
        count: finalOptions.count,
        sourceType: ['album'],
        success: resolve,
        fail: reject
      });
      return;
    }
    
    // 检查是否在App环境
    if (typeof plus !== 'undefined') {
      // App环境，使用plus API
      if (plus.os.name.toLowerCase() === 'android') {
        // 安卓平台选择文档
        chooseDocumentAndroid(finalOptions, resolve, reject);
      } else if (plus.os.name.toLowerCase() === 'ios') {
        // iOS平台选择文档
        chooseDocumentIOS(finalOptions, resolve, reject);
      } else {
        // 其他平台尝试使用plus.gallery.pick
        if (plus.gallery && typeof plus.gallery.pick === 'function') {
          plus.gallery.pick(
            (path) => {
              resolve({
                tempFilePaths: Array.isArray(path) ? path : [path],
                tempFiles: Array.isArray(path) ? path.map(p => ({ path: p })) : [{ path }]
              });
            },
            (error) => {
              reject(error);
            },
            {
              filter: 'image',
              multiple: finalOptions.count > 1,
              maximum: finalOptions.count,
              system: true
            }
          );
        } else {
          reject(new Error('当前环境不支持文档选择功能'));
        }
      }
    } else {
      // 非App环境，显示提示
      if (typeof uni !== 'undefined' && uni.showModal) {
        uni.showModal({
          title: '提示',
          content: '当前环境不支持文档选择功能，请使用其他方式上传文件',
          showCancel: false,
          success: () => {
            resolve({
              tempFilePaths: [],
              tempFiles: []
            });
          }
        });
      } else {
        reject(new Error('当前环境不支持文档选择功能'));
      }
    }
  });
}

/**
 * 安卓平台选择文档
 * @param {Object} options 配置选项
 * @param {Function} resolve Promise resolve
 * @param {Function} reject Promise reject
 */
function chooseDocumentAndroid(options, resolve, reject) {
  try {
    // 获取主Activity
    const main = plus.android.runtimeMainActivity();
    const Intent = plus.android.importClass('android.content.Intent');
    
    // 创建文档选择Intent
    const intent = new Intent(Intent.ACTION_GET_CONTENT);
    
    // 设置文档类型
    if (options.extensionFilter && options.extensionFilter.length > 0) {
      // 根据扩展名设置MIME类型
      const mimeTypes = options.extensionFilter.map(ext => {
        switch (ext.toLowerCase()) {
          case 'pdf': return 'application/pdf';
          case 'doc': return 'application/msword';
          case 'docx': return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
          case 'xls': return 'application/vnd.ms-excel';
          case 'xlsx': return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
          case 'ppt': return 'application/vnd.ms-powerpoint';
          case 'pptx': return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
          case 'txt': return 'text/plain';
          default: return '*/*';
        }
      });
      
      if (mimeTypes.length === 1) {
        intent.setType(mimeTypes[0]);
      } else {
        intent.setType('*/*');
        intent.putExtra(Intent.EXTRA_MIME_TYPES, mimeTypes);
      }
    } else {
      intent.setType('*/*');
    }
    
    intent.addCategory(Intent.CATEGORY_OPENABLE);
    
    // 设置多选
    if (options.count > 1) {
      intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
    }
    
    // 启动文档选择器
    main.startActivityForResult(intent, 1002);
    
    // 监听选择结果
    const handleActivityResult = (requestCode, resultCode, data) => {
      if (requestCode === 1002 && resultCode === main.RESULT_OK) {
        try {
          const uris = [];
          if (data.getClipData()) {
            // 多选文件
            const clipData = data.getClipData();
            for (let i = 0; i < clipData.getItemCount(); i++) {
              const item = clipData.getItemAt(i);
              const uri = item.getUri();
              uris.push(uri.toString());
            }
          } else {
            // 单选文件
            const uri = data.getData();
            uris.push(uri.toString());
          }
          
          // 转换为文件路径
          const filePaths = uris.map(uri => {
            return getFilePathFromUri(uri);
          });
          
          resolve({
            tempFilePaths: filePaths,
            tempFiles: filePaths.map(path => ({ path }))
          });
        } catch (error) {
          reject(error);
        }
      } else {
        reject(new Error('用户取消选择'));
      }
    };
    
    // 使用正确的方式监听Activity结果
    if (typeof plus.android.setActivityResultHandler === 'function') {
      plus.android.setActivityResultHandler(main, handleActivityResult);
    } else {
      // 降级处理：直接使用uni.chooseImage
      console.warn('plus.android.setActivityResultHandler 不可用，使用 uni.chooseImage');
      if (typeof uni !== 'undefined' && typeof uni.chooseImage === 'function') {
        uni.chooseImage({
          count: options.count || 1,
          sourceType: ['album'],
          success: resolve,
          fail: reject
        });
      } else {
        reject(new Error('当前环境不支持文档选择功能'));
      }
    }
  } catch (error) {
    console.error('安卓文档选择失败:', error);
    // 降级处理：直接使用uni.chooseImage
    if (typeof uni !== 'undefined' && typeof uni.chooseImage === 'function') {
      uni.chooseImage({
        count: options.count || 1,
        sourceType: ['album'],
        success: resolve,
        fail: reject
      });
    } else {
      reject(new Error('当前环境不支持文档选择功能'));
    }
  }
}

/**
 * iOS平台选择文档
 * @param {Object} options 配置选项
 * @param {Function} resolve Promise resolve
 * @param {Function} reject Promise reject
 */
function chooseDocumentIOS(options, resolve, reject) {
  try {
    // iOS使用UIDocumentPickerViewController
    const UIDocumentPickerViewController = plus.ios.importClass('UIDocumentPickerViewController');
    
    // 创建文档选择器
    const documentPicker = new UIDocumentPickerViewController();
    documentPicker.setAllowsMultipleSelection(options.count > 1);
    
    // 设置文档类型
    if (options.extensionFilter && options.extensionFilter.length > 0) {
      const documentTypes = options.extensionFilter.map(ext => {
        switch (ext.toLowerCase()) {
          case 'pdf': return 'com.adobe.pdf';
          case 'doc': return 'com.microsoft.word.doc';
          case 'docx': return 'org.openxmlformats.wordprocessingml.document';
          case 'xls': return 'com.microsoft.excel.xls';
          case 'xlsx': return 'org.openxmlformats.spreadsheetml.sheet';
          case 'ppt': return 'com.microsoft.powerpoint.ppt';
          case 'pptx': return 'org.openxmlformats.presentationml.presentation';
          case 'txt': return 'public.plain-text';
          default: return 'public.data';
        }
      });
      documentPicker.setDocumentTypes(documentTypes);
    } else {
      documentPicker.setDocumentTypes(['public.data']); // 支持所有文件类型
    }
    
    // 设置代理
    const delegate = plus.ios.implements('UIDocumentPickerDelegate', {
      'documentPicker:didPickDocumentsAtURLs:': (picker, urls) => {
        try {
          const filePaths = [];
          const count = urls.count();
          
          for (let i = 0; i < count; i++) {
            const url = urls.objectAtIndex(i);
            const path = url.path();
            filePaths.push(path);
          }
          
          resolve({
            tempFilePaths: filePaths,
            tempFiles: filePaths.map(path => ({ path }))
          });
        } catch (error) {
          reject(error);
        }
        
        // 清理
        plus.ios.deleteObject(documentPicker);
        plus.ios.deleteObject(delegate);
      },
      'documentPickerWasCancelled:': (picker) => {
        reject(new Error('用户取消选择'));
        
        // 清理
        plus.ios.deleteObject(documentPicker);
        plus.ios.deleteObject(delegate);
      }
    });
    
    documentPicker.setDelegate(delegate);
    
    // 获取当前控制器并显示
    const currentVC = plus.ios.invoke(plus.ios.newObject('UIApplication'), 'sharedApplication');
    const keyWindow = plus.ios.invoke(currentVC, 'keyWindow');
    const rootVC = plus.ios.invoke(keyWindow, 'rootViewController');
    
    plus.ios.invoke(rootVC, 'presentViewController:animated:completion:', documentPicker, true, null);
    
  } catch (error) {
    reject(error);
  }
}

/**
 * 上传文件
 * @param {Object} options 上传配置
 * @param {string} options.url 上传地址
 * @param {string|Array} options.filePath 文件路径
 * @param {string} options.name 文件对应的 key，开发者在服务端可以通过这个 key 可以获取到文件二进制内容
 * @param {Object} options.formData 额外的表单数据
 * @param {Object} options.header 设置请求的 header
 * @param {Function} options.onProgressUpdate 监听上传进度变化
 * @returns {Promise} 返回上传结果
 */
export function uploadFile(options) {
  return new Promise((resolve, reject) => {
    if (!options.url) {
      reject(new Error('上传地址不能为空'));
      return;
    }
    
    if (!options.filePath) {
      reject(new Error('文件路径不能为空'));
      return;
    }
    
    // 直接使用 uni.uploadFile，它在App环境下会自动调用原生上传功能
    const filePaths = Array.isArray(options.filePath) ? options.filePath : [options.filePath];
    
    // 如果是多文件上传，需要分别上传
    if (filePaths.length === 1) {
      // 单文件上传
      uni.uploadFile({
        url: options.url,
        filePath: filePaths[0],
        name: options.name || 'file',
        formData: options.formData || {},
        header: options.header || {},
        success: (res) => {
          try {
            const data = JSON.parse(res.data);
            resolve(data);
          } catch (e) {
            resolve(res.data);
          }
        },
        fail: reject
      });
    } else {
      // 多文件上传，使用Promise.all
      const uploadPromises = filePaths.map((filePath, index) => {
        return new Promise((uploadResolve, uploadReject) => {
          uni.uploadFile({
            url: options.url,
            filePath: filePath,
            name: options.name || `file${index}`,
            formData: options.formData || {},
            header: options.header || {},
            success: (res) => {
              try {
                const data = JSON.parse(res.data);
                uploadResolve(data);
              } catch (e) {
                uploadResolve(res.data);
              }
            },
            fail: uploadReject
          });
        });
      });
      
      Promise.all(uploadPromises)
        .then(resolve)
        .catch(reject);
    }
  });
}

/**
 * 选择并上传图片
 * @param {Object} options 配置选项
 * @param {string} options.uploadUrl 上传地址
 * @param {Object} options.chooseOptions 选择图片的配置
 * @param {Object} options.uploadOptions 上传的配置
 * @returns {Promise} 返回上传结果
 */
export function chooseAndUploadImage(options = {}) {
  return new Promise(async (resolve, reject) => {
    try {
      // 1. 选择图片
      const chooseResult = await chooseImage(options.chooseOptions || {});
      
      // 2. 上传图片
      const uploadPromises = chooseResult.tempFilePaths.map(filePath => {
        return uploadFile({
          url: options.uploadUrl,
          filePath: filePath,
          name: options.name || 'file',
          formData: options.formData || {},
          header: options.header || {},
          onProgressUpdate: options.onProgressUpdate
        });
      });
      
      const uploadResults = await Promise.all(uploadPromises);
      resolve(uploadResults);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * 选择并上传文档
 * @param {Object} options 配置选项
 * @param {string} options.uploadUrl 上传地址
 * @param {Object} options.chooseOptions 选择文档的配置
 * @param {Object} options.uploadOptions 上传的配置
 * @param {Function} options.onProgressUpdate 上传进度回调
 * @returns {Promise} 返回上传结果
 */
export function chooseAndUploadDocument(options = {}) {
  return new Promise(async (resolve, reject) => {
    try {
      // 1. 选择文档
      const chooseResult = await chooseDocument(options.chooseOptions || {});
      
      // 2. 上传文档
      const uploadPromises = chooseResult.tempFilePaths.map((filePath, index) => {
        // 获取文件名
        const fileName = getFileNameFromPath(filePath);
        
        return uploadFile({
          url: options.uploadUrl,
          filePath: filePath,
          name: options.name || 'file',
          formData: {
            ...options.formData,
            fileName: fileName
          },
          header: options.header || {},
          onProgressUpdate: (progress) => {
            if (options.onProgressUpdate) {
              options.onProgressUpdate({
                ...progress,
                fileIndex: index,
                fileName: fileName
              });
            }
          }
        });
      });
      
      const uploadResults = await Promise.all(uploadPromises);
      resolve(uploadResults);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * 从文件路径中获取文件名
 * @param {string} filePath 文件路径
 * @returns {string} 文件名
 */
function getFileNameFromPath(filePath) {
  if (!filePath) return '';
  
  // 处理不同路径分隔符
  const pathParts = filePath.split(/[\/\\]/);
  return pathParts[pathParts.length - 1] || '';
}

/**
 * 压缩图片
 * @param {Object} options 压缩配置
 * @param {string} options.src 图片路径
 * @param {number} options.quality 压缩质量，默认0.8
 * @param {number} options.width 压缩后的宽度
 * @param {number} options.height 压缩后的高度
 * @returns {Promise} 返回压缩后的图片路径
 */
export function compressImage(options) {
  return new Promise((resolve, reject) => {
    if (!options.src) {
      reject(new Error('图片路径不能为空'));
      return;
    }
    
    const defaultOptions = {
      quality: 0.8,
      width: 800,
      height: 600
    };
    
    const finalOptions = { ...defaultOptions, ...options };
    
    if (typeof plus !== 'undefined' && plus.zip) {
      // 使用 plus.zip 压缩图片
      plus.zip.compressImage(
        options.src,
        (path) => {
          resolve(path);
        },
        (error) => {
          reject(error);
        },
        {
          quality: finalOptions.quality,
          width: finalOptions.width,
          height: finalOptions.height,
          overwrite: true
        }
      );
    } else {
      // 降级到 uni.compressImage
      uni.compressImage({
        ...finalOptions,
        success: (res) => resolve(res.tempFilePath),
        fail: reject
      });
    }
  });
}

/**
 * 保存图片到相册
 * @param {string} filePath 图片路径
 * @returns {Promise} 返回保存结果
 */
export function saveImageToPhotosAlbum(filePath) {
  return new Promise((resolve, reject) => {
    if (!filePath) {
      reject(new Error('图片路径不能为空'));
      return;
    }
    
    if (typeof plus !== 'undefined' && plus.gallery) {
      // 使用 plus.gallery.save 保存图片
      plus.gallery.save(
        filePath,
        () => {
          resolve({ success: true });
        },
        (error) => {
          reject(error);
        }
      );
    } else {
      // 降级到 uni.saveImageToPhotosAlbum
      uni.saveImageToPhotosAlbum({
        filePath: filePath,
        success: resolve,
        fail: reject
      });
    }
  });
}

/**
 * 预览图片
 * @param {Object} options 预览配置
 * @param {Array} options.urls 图片链接列表
 * @param {number} options.current 当前显示图片的索引
 * @returns {Promise} 返回预览结果
 */
export function previewImage(options) {
  return new Promise((resolve, reject) => {
    if (!options.urls || !options.urls.length) {
      reject(new Error('图片链接列表不能为空'));
      return;
    }
    
    if (typeof plus !== 'undefined' && plus.nativeUI) {
      // 使用 plus.nativeUI.previewImage 预览图片
      plus.nativeUI.previewImage(
        options.urls,
        {
          current: options.current || 0,
          indicator: 'number'
        },
        () => {
          resolve({ success: true });
        }
      );
    } else {
      // 降级到 uni.previewImage
      uni.previewImage({
        ...options,
        success: resolve,
        fail: reject
      });
    }
  });
}

/**
 * 测试API可用性（用于调试）
 * @returns {Object} 返回各API的可用状态
 */
export function testApiAvailability() {
  const result = {
    plus: typeof plus !== 'undefined',
    uni: typeof uni !== 'undefined',
    'uni.chooseFile': typeof uni !== 'undefined' && typeof uni.chooseFile === 'function',
    'uni.chooseImage': typeof uni !== 'undefined' && typeof uni.chooseImage === 'function',
    'plus.android': typeof plus !== 'undefined' && typeof plus.android !== 'undefined',
    'plus.android.setActivityResultHandler': typeof plus !== 'undefined' && 
      typeof plus.android !== 'undefined' && 
      typeof plus.android.setActivityResultHandler === 'function',
    'plus.ios': typeof plus !== 'undefined' && typeof plus.ios !== 'undefined',
    platform: typeof plus !== 'undefined' && plus.os ? plus.os.name : 'unknown'
  };
  
  console.log('API可用性测试结果:', result);
  return result;
}

/**
 * 测试文件选择功能（用于调试）
 * @returns {Promise} 返回测试结果
 */
export function testFileSelection() {
  return new Promise((resolve, reject) => {
    console.log('开始测试文件选择功能...');
    
    // 测试API可用性
    const apiStatus = testApiAvailability();
    console.log('API状态:', apiStatus);
    
    // 尝试选择文件
    chooseFile({ count: 1 })
      .then(result => {
        console.log('文件选择成功:', result);
        resolve({
          success: true,
          result: result,
          apiStatus: apiStatus
        });
      })
      .catch(error => {
        console.error('文件选择失败:', error);
        resolve({
          success: false,
          error: error.message,
          apiStatus: apiStatus
        });
      });
  });
}
