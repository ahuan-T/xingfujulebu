/*
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-01-27 10:00:00
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-08-20 10:33:25
 * @FilePath: /xingfujulebu_coach/src/utils/fileUploadExample.js
 * @Description: 文件上传使用示例
 */

import { 
  chooseFile, 
  chooseDocument, 
  uploadFile, 
  chooseAndUploadDocument 
} from './index.js';

/**
 * 文件上传示例类
 */
export class FileUploadExample {
  constructor(uploadUrl) {
    this.uploadUrl = uploadUrl;
    this.fileList = [];
  }

  /**
   * 选择并上传文档（参考CSDN文章实现）
   * @param {Object} options 配置选项
   * @returns {Promise} 返回上传结果
   */
  async chooseAndUploadDocument(options = {}) {
    try {
      // 确保fileList存在
      if (!this.fileList) {
        this.fileList = [];
      }

      // 选择文档
      const chooseResult = await chooseDocument({
        count: options.count || 1,
        extensionFilter: options.extensionFilter || []
      });

      // 上传文档
      const uploadPromises = chooseResult.tempFilePaths.map((filePath, index) => {
        const fileName = this.getFileNameFromPath(filePath);
        
        return this.uploadFile(filePath, fileName, {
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
      
      // 添加到文件列表
      uploadResults.forEach(result => {
        this.fileList.push(result);
      });

      return uploadResults;
    } catch (error) {
      console.error('选择并上传文档失败:', error);
      throw error;
    }
  }

  /**
   * 上传单个文件
   * @param {string} filePath 文件路径
   * @param {string} fileName 文件名
   * @param {Object} options 上传配置
   * @returns {Promise} 返回上传结果
   */
  async uploadFile(filePath, fileName, options = {}) {
    try {
      const result = await uploadFile({
        url: this.uploadUrl,
        filePath: filePath,
        name: 'file',
        formData: {
          fileName: fileName,
          ...options.formData
        },
        header: {
          'Content-Type': 'multipart/form-data',
          ...options.header
        },
        onProgressUpdate: options.onProgressUpdate
      });

      return {
        ...result,
        fileName: fileName,
        filePath: filePath
      };
    } catch (error) {
      console.error('上传文件失败:', error);
      throw error;
    }
  }

  /**
   * 从文件路径中获取文件名
   * @param {string} filePath 文件路径
   * @returns {string} 文件名
   */
  getFileNameFromPath(filePath) {
    if (!filePath) return '';
    
    // 处理不同路径分隔符
    const pathParts = filePath.split(/[\/\\]/);
    return pathParts[pathParts.length - 1] || '';
  }

  /**
   * 移除文件
   * @param {number} index 文件索引
   */
  removeFile(index) {
    if (this.fileList && this.fileList[index]) {
      this.fileList.splice(index, 1);
    }
  }

  /**
   * 清空文件列表
   */
  clearFiles() {
    this.fileList = [];
  }

  /**
   * 获取文件列表
   * @returns {Array} 文件列表
   */
  getFileList() {
    return this.fileList;
  }
}

/**
 * Vue组件中使用示例
 */
export const fileUploadMixin = {
  data() {
    return {
      fileUploader: null,
      uploading: false,
      uploadProgress: 0
    };
  },
  
  created() {
    // 初始化文件上传器
    this.fileUploader = new FileUploadExample('https://api.example.com/upload');
  },
  
  methods: {
    /**
     * 选择并上传文档
     */
    async chooseAndUploadDocument() {
      try {
        this.uploading = true;
        this.uploadProgress = 0;
        
        const results = await this.fileUploader.chooseAndUploadDocument({
          count: 1,
          extensionFilter: ['pdf', 'doc', 'docx', 'xls', 'xlsx'],
          onProgressUpdate: (progress) => {
            this.uploadProgress = progress.progress || 0;
          }
        });
        
        console.log('上传成功:', results);
        uni.showToast({
          title: '上传成功',
          icon: 'success'
        });
        
      } catch (error) {
        console.error('上传失败:', error);
        uni.showToast({
          title: '上传失败',
          icon: 'error'
        });
      } finally {
        this.uploading = false;
        this.uploadProgress = 0;
      }
    },
    
    /**
     * 移除文件
     */
    removeFile(index) {
      this.fileUploader.removeFile(index);
    },
    
    /**
     * 获取文件列表
     */
    getFileList() {
      return this.fileUploader.getFileList();
    }
  }
};