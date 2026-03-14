/**
 * 登录页面交互脚本
 * 包含表单验证、密码显示/隐藏、记住我、第三方登录等功能
 */

(function() {
    'use strict';

    // DOM 元素
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const passwordToggle = document.getElementById('passwordToggle');
    const rememberMeCheckbox = document.getElementById('rememberMe');
    const loginButton = document.getElementById('loginButton');
    const toast = document.getElementById('toast');

    // 错误消息元素
    const usernameError = document.getElementById('usernameError');
    const passwordError = document.getElementById('passwordError');

    // 验证规则
    const validationRules = {
        username: {
            required: true,
            minLength: 3,
            maxLength: 50,
            validate: (value) => {
                // 检查是否为邮箱格式
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                // 检查是否为有效用户名（字母、数字、下划线、中文）
                const usernameRegex = /^[a-zA-Z0-9_\u4e00-\u9fa5]+$/;
                
                if (emailRegex.test(value)) {
                    return { valid: true, message: '' };
                }
                
                if (usernameRegex.test(value) && value.length >= 3) {
                    return { valid: true, message: '' };
                }
                
                return { 
                    valid: false, 
                    message: '请输入有效的用户名（3-50字符）或邮箱地址' 
                };
            }
        },
        password: {
            required: true,
            minLength: 6,
            maxLength: 128,
            validate: (value) => {
                if (value.length < 6) {
                    return { 
                        valid: false, 
                        message: '密码长度至少为6个字符' 
                    };
                }
                
                if (value.length > 128) {
                    return { 
                        valid: false, 
                        message: '密码长度不能超过128个字符' 
                    };
                }
                
                return { valid: true, message: '' };
            }
        }
    };

    /**
     * 初始化函数
     */
    function init() {
        loadRememberedUser();
        bindEvents();
        setupInputValidation();
    }

    /**
     * 绑定事件处理
     */
    function bindEvents() {
        // 表单提交
        loginForm.addEventListener('submit', handleFormSubmit);

        // 密码显示/隐藏切换
        passwordToggle.addEventListener('click', togglePasswordVisibility);

        // 第三方登录按钮
        document.querySelectorAll('.social-button').forEach(button => {
            button.addEventListener('click', handleSocialLogin);
        });

        // 忘记密码链接
        document.querySelector('.forgot-password').addEventListener('click', handleForgotPassword);

        // 注册链接
        document.querySelector('.register-link a').addEventListener('click', handleRegister);

        // 输入框失焦验证
        usernameInput.addEventListener('blur', () => validateField('username'));
        passwordInput.addEventListener('blur', () => validateField('password'));

        // 输入时清除错误状态
        usernameInput.addEventListener('input', () => clearError('username'));
        passwordInput.addEventListener('input', () => clearError('password'));

        // 键盘快捷键
        document.addEventListener('keydown', handleKeyboardShortcuts);
    }

    /**
     * 设置输入验证
     */
    function setupInputValidation() {
        // 限制输入长度
        usernameInput.addEventListener('input', (e) => {
            if (e.target.value.length > 50) {
                e.target.value = e.target.value.slice(0, 50);
            }
        });

        passwordInput.addEventListener('input', (e) => {
            if (e.target.value.length > 128) {
                e.target.value = e.target.value.slice(0, 128);
            }
        });
    }

    /**
     * 验证单个字段
     */
    function validateField(fieldName) {
        const input = fieldName === 'username' ? usernameInput : passwordInput;
        const errorElement = fieldName === 'username' ? usernameError : passwordError;
        const rule = validationRules[fieldName];
        const value = input.value.trim();

        // 清除之前的错误状态
        input.classList.remove('error');
        errorElement.textContent = '';

        // 必填检查
        if (rule.required && !value) {
            showFieldError(fieldName, '此字段为必填项');
            return false;
        }

        // 自定义验证
        if (value && rule.validate) {
            const result = rule.validate(value);
            if (!result.valid) {
                showFieldError(fieldName, result.message);
                return false;
            }
        }

        return true;
    }

    /**
     * 显示字段错误
     */
    function showFieldError(fieldName, message) {
        const input = fieldName === 'username' ? usernameInput : passwordInput;
        const errorElement = fieldName === 'username' ? usernameError : passwordError;

        input.classList.add('error');
        errorElement.textContent = message;

        // 添加抖动动画
        const formGroup = input.closest('.form-group');
        formGroup.classList.add('shake');
        setTimeout(() => {
            formGroup.classList.remove('shake');
        }, 500);
    }

    /**
     * 清除错误状态
     */
    function clearError(fieldName) {
        const input = fieldName === 'username' ? usernameInput : passwordInput;
        const errorElement = fieldName === 'username' ? usernameError : passwordError;

        input.classList.remove('error');
        errorElement.textContent = '';
    }

    /**
     * 验证整个表单
     */
    function validateForm() {
        const isUsernameValid = validateField('username');
        const isPasswordValid = validateField('password');
        return isUsernameValid && isPasswordValid;
    }

    /**
     * 处理表单提交
     */
    async function handleFormSubmit(e) {
        e.preventDefault();

        // 验证表单
        if (!validateForm()) {
            showToast('请检查并修正表单中的错误', 'error');
            return;
        }

        // 获取表单数据
        const formData = {
            username: usernameInput.value.trim(),
            password: passwordInput.value,
            rememberMe: rememberMeCheckbox.checked
        };

        // 设置加载状态
        setLoadingState(true);

        try {
            // 模拟登录请求
            await simulateLogin(formData);
            
            // 保存记住的用户名
            if (formData.rememberMe) {
                localStorage.setItem('rememberedUsername', formData.username);
            } else {
                localStorage.removeItem('rememberedUsername');
            }

            showToast('登录成功！正在跳转...', 'success');
            
            // 模拟跳转延迟
            setTimeout(() => {
                console.log('登录成功，准备跳转...');
                // window.location.href = '/dashboard';
            }, 1500);

        } catch (error) {
            showToast(error.message || '登录失败，请重试', 'error');
        } finally {
            setLoadingState(false);
        }
    }

    /**
     * 模拟登录请求
     */
    function simulateLogin(formData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // 模拟验证（实际项目中应该发送到后端）
                if (formData.username === 'admin' && formData.password === '123456') {
                    resolve({ success: true, message: '登录成功' });
                } else if (formData.username === 'test@test.com' && formData.password === '123456') {
                    resolve({ success: true, message: '登录成功' });
                } else {
                    // 模拟随机成功（用于演示）
                    if (Math.random() > 0.3) {
                        resolve({ success: true, message: '登录成功' });
                    } else {
                        reject(new Error('用户名或密码错误'));
                    }
                }
            }, 1500);
        });
    }

    /**
     * 设置加载状态
     */
    function setLoadingState(isLoading) {
        const buttonText = loginButton.querySelector('.button-text');
        const buttonLoader = loginButton.querySelector('.button-loader');

        loginButton.disabled = isLoading;
        buttonText.style.display = isLoading ? 'none' : 'block';
        buttonLoader.style.display = isLoading ? 'flex' : 'none';

        // 禁用/启用输入框
        usernameInput.disabled = isLoading;
        passwordInput.disabled = isLoading;
        rememberMeCheckbox.disabled = isLoading;
    }

    /**
     * 切换密码显示/隐藏
     */
    function togglePasswordVisibility() {
        const eyeIcon = passwordToggle.querySelector('.eye-icon');
        const eyeOffIcon = passwordToggle.querySelector('.eye-off-icon');
        const isPasswordVisible = passwordInput.type === 'text';

        if (isPasswordVisible) {
            passwordInput.type = 'password';
            eyeIcon.style.display = 'block';
            eyeOffIcon.style.display = 'none';
            passwordToggle.setAttribute('aria-label', '显示密码');
        } else {
            passwordInput.type = 'text';
            eyeIcon.style.display = 'none';
            eyeOffIcon.style.display = 'block';
            passwordToggle.setAttribute('aria-label', '隐藏密码');
        }
    }

    /**
     * 加载记住的用户名
     */
    function loadRememberedUser() {
        const rememberedUsername = localStorage.getItem('rememberedUsername');
        if (rememberedUsername) {
            usernameInput.value = rememberedUsername;
            rememberMeCheckbox.checked = true;
        }
    }

    /**
     * 处理第三方登录
     */
    function handleSocialLogin(e) {
        const button = e.currentTarget;
        const platform = button.classList.contains('wechat') ? '微信' :
                        button.classList.contains('qq') ? 'QQ' : '微博';

        showToast(`正在唤起${platform}登录...`, 'warning');

        // 模拟第三方登录
        setTimeout(() => {
            console.log(`${platform}登录授权中...`);
        }, 500);
    }

    /**
     * 处理忘记密码
     */
    function handleForgotPassword(e) {
        e.preventDefault();
        showToast('密码重置功能即将开放', 'warning');
    }

    /**
     * 处理注册
     */
    function handleRegister(e) {
        e.preventDefault();
        showToast('注册页面即将开放', 'warning');
    }

    /**
     * 显示 Toast 提示
     */
    function showToast(message, type = 'info') {
        const toastMessage = toast.querySelector('.toast-message');
        
        // 移除之前的类型类
        toast.classList.remove('success', 'error', 'warning');
        
        // 添加新的类型类
        toast.classList.add(type);
        toastMessage.textContent = message;
        
        // 显示 Toast
        toast.classList.add('show');

        // 3秒后自动隐藏
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    /**
     * 键盘快捷键处理
     */
    function handleKeyboardShortcuts(e) {
        // ESC 键清除错误
        if (e.key === 'Escape') {
            clearError('username');
            clearError('password');
        }

        // Ctrl/Cmd + Enter 提交表单
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            loginForm.dispatchEvent(new Event('submit'));
        }
    }

    /**
     * 防抖函数
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * 节流函数
     */
    function throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // 页面加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // 暴露全局函数（用于调试）
    window.loginPage = {
        showToast,
        validateForm,
        setLoadingState
    };

})();
