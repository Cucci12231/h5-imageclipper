class ImageCropper {
    constructor() {
        this.originalImage = null;
        this.currentRotation = 0;
        this.flipHorizontal = false;
        this.flipVertical = false;
        this.currentRatio = 'free';
        this.ratioValue = null;
        
        this.cropBox = {
            x: 0,
            y: 0,
            width: 0,
            height: 0
        };

        this.imageDisplay = {
            x: 0,
            y: 0,
            width: 0,
            height: 0
        };

        this.isDragging = false;
        this.isResizing = false;
        this.resizeHandle = null;
        this.startX = 0;
        this.startY = 0;
        this.startCropX = 0;
        this.startCropY = 0;
        this.startCropW = 0;
        this.startCropH = 0;

        this.initElements();
        this.bindEvents();
    }

    initElements() {
        // 上传相关
        this.uploadSection = document.getElementById('uploadSection');
        this.uploadBox = document.getElementById('uploadBox');
        this.fileInput = document.getElementById('fileInput');
        
        // 加载动画
        this.loadingOverlay = document.getElementById('loadingOverlay');
        
        // 编辑区域
        this.editorSection = document.getElementById('editorSection');
        this.previewContainer = document.getElementById('previewContainer');
        this.imageWrapper = document.getElementById('imageWrapper');
        this.previewImage = document.getElementById('previewImage');
        this.cropBoxEl = document.getElementById('cropBox');
        
        // 覆盖层
        this.cropTop = document.getElementById('cropTop');
        this.cropBottom = document.getElementById('cropBottom');
        this.cropLeft = document.getElementById('cropLeft');
        this.cropRight = document.getElementById('cropRight');
        
        // 调整点
        this.handleTL = document.getElementById('handleTL');
        this.handleTC = document.getElementById('handleTC');
        this.handleTR = document.getElementById('handleTR');
        this.handleCL = document.getElementById('handleCL');
        this.handleCR = document.getElementById('handleCR');
        this.handleBL = document.getElementById('handleBL');
        this.handleBC = document.getElementById('handleBC');
        this.handleBR = document.getElementById('handleBR');
        
        // 控制按钮
        this.ratioBtns = document.querySelectorAll('.ratio-btn');
        this.rotateLeftBtn = document.getElementById('rotateLeft');
        this.rotateRightBtn = document.getElementById('rotateRight');
        this.rotate180Btn = document.getElementById('rotate180');
        this.flipHBtn = document.getElementById('flipH');
        this.flipVBtn = document.getElementById('flipV');
        this.resetBtn = document.getElementById('resetBtn');
        this.cropBtn = document.getElementById('cropBtn');
        
        // 结果区域
        this.resultSection = document.getElementById('resultSection');
        this.resultImage = document.getElementById('resultImage');
        this.backBtn = document.getElementById('backBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
    }

    bindEvents() {
        // 上传事件
        this.uploadBox.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // 拖拽上传
        this.uploadBox.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadBox.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.uploadBox.addEventListener('drop', (e) => this.handleDrop(e));
        
        // 裁剪框拖动
        this.cropBoxEl.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.cropBoxEl.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
        
        // 全局事件
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        document.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        document.addEventListener('touchend', (e) => this.handleTouchEnd(e));
        
        // 控制按钮
        this.ratioBtns.forEach(btn => {
            btn.addEventListener('click', () => this.setRatio(btn.dataset.ratio));
        });
        
        this.rotateLeftBtn.addEventListener('click', () => this.rotate(-90));
        this.rotateRightBtn.addEventListener('click', () => this.rotate(90));
        this.rotate180Btn.addEventListener('click', () => this.rotate(180));
        this.flipHBtn.addEventListener('click', () => this.flip('horizontal'));
        this.flipVBtn.addEventListener('click', () => this.flip('vertical'));
        this.resetBtn.addEventListener('click', () => this.reset());
        this.cropBtn.addEventListener('click', () => this.performCrop());
        
        // 结果按钮
        this.backBtn.addEventListener('click', () => this.showEditor());
        this.downloadBtn.addEventListener('click', () => this.downloadImage());
        
        // 窗口调整
        window.addEventListener('resize', () => {
            if (this.originalImage) {
                this.updateImageDisplay();
            }
        });
    }

    handleDragOver(e) {
        e.preventDefault();
        this.uploadBox.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.uploadBox.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        this.uploadBox.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type.startsWith('image/')) {
            this.loadImage(files[0]);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            this.loadImage(file);
        }
    }

    loadImage(file) {
        this.showLoading();
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                this.originalImage = img;
                this.currentRotation = 0;
                this.flipHorizontal = false;
                this.flipVertical = false;
                this.currentRatio = 'free';
                this.ratioValue = null;
                
                this.previewImage.src = e.target.result;
                this.hideLoading();
                this.showEditor();
                this.updateImageDisplay();
                this.setRatio('free', true);
                this.updateRatioButtons();
            };
            img.onerror = () => {
                this.hideLoading();
                alert('图片加载失败，请尝试其他图片');
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    showLoading() {
        this.loadingOverlay.style.display = 'flex';
    }

    hideLoading() {
        this.loadingOverlay.style.display = 'none';
    }

    showEditor() {
        this.uploadSection.style.display = 'none';
        this.resultSection.style.display = 'none';
        this.editorSection.style.display = 'flex';
        this.editorSection.classList.add('fade-in');
    }

    showResult() {
        this.uploadSection.style.display = 'none';
        this.editorSection.style.display = 'none';
        this.resultSection.style.display = 'flex';
        this.resultSection.classList.add('fade-in');
    }

    updateImageDisplay() {
        if (!this.originalImage) return;
        
        const containerRect = this.previewContainer.getBoundingClientRect();
        const containerWidth = containerRect.width;
        const containerHeight = containerWidth * 0.75;
        
        const isRotated90 = Math.abs(this.currentRotation) === 90 || Math.abs(this.currentRotation) === 270;
        let imgWidth, imgHeight;
        
        if (isRotated90) {
            imgWidth = this.originalImage.height;
            imgHeight = this.originalImage.width;
        } else {
            imgWidth = this.originalImage.width;
            imgHeight = this.originalImage.height;
        }
        
        const scaleX = containerWidth / imgWidth;
        const scaleY = containerHeight / imgHeight;
        const scale = Math.min(scaleX, scaleY);
        
        const displayWidth = imgWidth * scale;
        const displayHeight = imgHeight * scale;
        
        this.imageDisplay = {
            x: (containerWidth - displayWidth) / 2,
            y: (containerHeight - displayHeight) / 2,
            width: displayWidth,
            height: displayHeight
        };
        
        this.updateImageTransform();
        this.updateCropBoxConstraints();
    }

    updateImageTransform() {
        const scaleX = this.flipHorizontal ? -1 : 1;
        const scaleY = this.flipVertical ? -1 : 1;
        
        this.previewImage.style.transform = `rotate(${this.currentRotation}deg) scale(${scaleX}, ${scaleY})`;
    }

    updateCropBoxConstraints() {
        const imgDisplay = this.imageDisplay;
        
        if (this.cropBox.width === 0 && this.cropBox.height === 0) {
            this.cropBox.x = imgDisplay.x + imgDisplay.width * 0.1;
            this.cropBox.y = imgDisplay.y + imgDisplay.height * 0.1;
            this.cropBox.width = imgDisplay.width * 0.8;
            this.cropBox.height = imgDisplay.height * 0.8;
            
            if (this.ratioValue) {
                this.applyRatio();
            }
        }
        
        this.updateCropBoxDisplay();
    }

    applyRatio() {
        if (!this.ratioValue) return;
        
        const imgDisplay = this.imageDisplay;
        const maxWidth = imgDisplay.width * 0.8;
        const maxHeight = imgDisplay.height * 0.8;
        
        let targetWidth, targetHeight;
        
        if (maxWidth / this.ratioValue <= maxHeight) {
            targetWidth = maxWidth;
            targetHeight = maxWidth / this.ratioValue;
        } else {
            targetHeight = maxHeight;
            targetWidth = maxHeight * this.ratioValue;
        }
        
        this.cropBox.width = targetWidth;
        this.cropBox.height = targetHeight;
        this.cropBox.x = imgDisplay.x + (imgDisplay.width - targetWidth) / 2;
        this.cropBox.y = imgDisplay.y + (imgDisplay.height - targetHeight) / 2;
        
        this.updateCropBoxDisplay();
    }

    updateCropBoxDisplay() {
        this.cropBoxEl.style.left = this.cropBox.x + 'px';
        this.cropBoxEl.style.top = this.cropBox.y + 'px';
        this.cropBoxEl.style.width = this.cropBox.width + 'px';
        this.cropBoxEl.style.height = this.cropBox.height + 'px';
        
        const imgDisplay = this.imageDisplay;
        const cropBox = this.cropBox;
        
        this.cropTop.style.top = imgDisplay.y + 'px';
        this.cropTop.style.left = imgDisplay.x + 'px';
        this.cropTop.style.width = imgDisplay.width + 'px';
        this.cropTop.style.height = (cropBox.y - imgDisplay.y) + 'px';
        this.cropTop.style.right = 'auto';
        this.cropTop.style.bottom = 'auto';
        
        this.cropBottom.style.top = (cropBox.y + cropBox.height) + 'px';
        this.cropBottom.style.left = imgDisplay.x + 'px';
        this.cropBottom.style.width = imgDisplay.width + 'px';
        this.cropBottom.style.height = (imgDisplay.y + imgDisplay.height - cropBox.y - cropBox.height) + 'px';
        this.cropBottom.style.right = 'auto';
        this.cropBottom.style.bottom = 'auto';
        
        this.cropLeft.style.top = cropBox.y + 'px';
        this.cropLeft.style.left = imgDisplay.x + 'px';
        this.cropLeft.style.width = (cropBox.x - imgDisplay.x) + 'px';
        this.cropLeft.style.height = cropBox.height + 'px';
        this.cropLeft.style.right = 'auto';
        this.cropLeft.style.bottom = 'auto';
        
        this.cropRight.style.top = cropBox.y + 'px';
        this.cropRight.style.left = (cropBox.x + cropBox.width) + 'px';
        this.cropRight.style.width = (imgDisplay.x + imgDisplay.width - cropBox.x - cropBox.width) + 'px';
        this.cropRight.style.height = cropBox.height + 'px';
        this.cropRight.style.right = 'auto';
        this.cropRight.style.bottom = 'auto';
    }

    setRatio(ratio, isInitial = false) {
        this.currentRatio = ratio;
        
        switch (ratio) {
            case 'free':
                this.ratioValue = null;
                break;
            case '1:1':
                this.ratioValue = 1;
                break;
            case '4:3':
                this.ratioValue = 4 / 3;
                break;
            case '16:9':
                this.ratioValue = 16 / 9;
                break;
        }
        
        this.updateRatioButtons();
        
        if (this.originalImage && !isInitial) {
            this.applyRatio();
        }
    }

    updateRatioButtons() {
        this.ratioBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.ratio === this.currentRatio);
        });
    }

    rotate(degrees) {
        this.currentRotation = (this.currentRotation + degrees) % 360;
        if (this.currentRotation < 0) {
            this.currentRotation += 360;
        }
        this.updateImageTransform();
        this.updateImageDisplay();
    }

    flip(direction) {
        if (direction === 'horizontal') {
            this.flipHorizontal = !this.flipHorizontal;
        } else {
            this.flipVertical = !this.flipVertical;
        }
        this.updateImageTransform();
    }

    reset() {
        this.currentRotation = 0;
        this.flipHorizontal = false;
        this.flipVertical = false;
        this.cropBox = { x: 0, y: 0, width: 0, height: 0 };
        this.setRatio('free');
        this.updateImageTransform();
        this.updateImageDisplay();
    }

    getEventPos(e) {
        if (e.touches && e.touches.length > 0) {
            return { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
        return { x: e.clientX, y: e.clientY };
    }

    handleMouseDown(e) {
        const pos = this.getEventPos(e);
        this.startX = pos.x;
        this.startY = pos.y;
        
        const target = e.target;
        
        if (target.classList.contains('resize-handle')) {
            this.isResizing = true;
            this.resizeHandle = target.id;
        } else if (target === this.cropBoxEl || target.classList.contains('grid-line')) {
            this.isDragging = true;
        }
        
        if (this.isDragging || this.isResizing) {
            e.preventDefault();
            e.stopPropagation();
            this.startCropX = this.cropBox.x;
            this.startCropY = this.cropBox.y;
            this.startCropW = this.cropBox.width;
            this.startCropH = this.cropBox.height;
        }
    }

    handleTouchStart(e) {
        this.handleMouseDown(e);
    }

    handleMouseMove(e) {
        if (!this.isDragging && !this.isResizing) return;
        
        e.preventDefault();
        const pos = this.getEventPos(e);
        const dx = pos.x - this.startX;
        const dy = pos.y - this.startY;
        
        const imgDisplay = this.imageDisplay;
        const minSize = 40;
        
        if (this.isDragging) {
            let newX = this.startCropX + dx;
            let newY = this.startCropY + dy;
            
            newX = Math.max(imgDisplay.x, Math.min(newX, imgDisplay.x + imgDisplay.width - this.cropBox.width));
            newY = Math.max(imgDisplay.y, Math.min(newY, imgDisplay.y + imgDisplay.height - this.cropBox.height));
            
            this.cropBox.x = newX;
            this.cropBox.y = newY;
        } else if (this.isResizing) {
            let newX = this.startCropX;
            let newY = this.startCropY;
            let newW = this.startCropW;
            let newH = this.startCropH;
            
            switch (this.resizeHandle) {
                case 'handleTL':
                    newX = this.startCropX + dx;
                    newY = this.startCropY + dy;
                    newW = this.startCropW - dx;
                    newH = this.startCropH - dy;
                    break;
                case 'handleTC':
                    newY = this.startCropY + dy;
                    newH = this.startCropH - dy;
                    break;
                case 'handleTR':
                    newY = this.startCropY + dy;
                    newW = this.startCropW + dx;
                    newH = this.startCropH - dy;
                    break;
                case 'handleCL':
                    newX = this.startCropX + dx;
                    newW = this.startCropW - dx;
                    break;
                case 'handleCR':
                    newW = this.startCropW + dx;
                    break;
                case 'handleBL':
                    newX = this.startCropX + dx;
                    newW = this.startCropW - dx;
                    newH = this.startCropH + dy;
                    break;
                case 'handleBC':
                    newH = this.startCropH + dy;
                    break;
                case 'handleBR':
                    newW = this.startCropW + dx;
                    newH = this.startCropH + dy;
                    break;
            }
            
            if (this.ratioValue) {
                newH = newW / this.ratioValue;
                
                if (this.resizeHandle.includes('T')) {
                    newY = this.startCropY + (this.startCropH - newH);
                }
                if (this.resizeHandle.includes('L') && !this.resizeHandle.includes('R')) {
                    newX = this.startCropX + (this.startCropW - newW);
                }
            }
            
            if (newW >= minSize && newH >= minSize) {
                if (newX >= imgDisplay.x && newX + newW <= imgDisplay.x + imgDisplay.width) {
                    this.cropBox.x = newX;
                    this.cropBox.width = newW;
                }
                if (newY >= imgDisplay.y && newY + newH <= imgDisplay.y + imgDisplay.height) {
                    this.cropBox.y = newY;
                    this.cropBox.height = newH;
                }
            }
        }
        
        this.updateCropBoxDisplay();
    }

    handleTouchMove(e) {
        this.handleMouseMove(e);
    }

    handleMouseUp(e) {
        this.isDragging = false;
        this.isResizing = false;
        this.resizeHandle = null;
    }

    handleTouchEnd(e) {
        this.handleMouseUp(e);
    }

    performCrop() {
        if (!this.originalImage) return;
        
        this.showLoading();
        
        setTimeout(() => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            const imgDisplay = this.imageDisplay;
            const cropBox = this.cropBox;
            
            const scaleX = this.originalImage.width / imgDisplay.width;
            const scaleY = this.originalImage.height / imgDisplay.height;
            
            const isRotated90 = Math.abs(this.currentRotation) === 90 || Math.abs(this.currentRotation) === 270;
            
            let cropX, cropY, cropW, cropH;
            
            if (isRotated90) {
                const temp = scaleX;
                scaleX = scaleY;
                scaleY = temp;
            }
            
            cropX = (cropBox.x - imgDisplay.x) * scaleX;
            cropY = (cropBox.y - imgDisplay.y) * scaleY;
            cropW = cropBox.width * scaleX;
            cropH = cropBox.height * scaleY;
            
            const tempCanvas = document.createElement('canvas');
            const tempCtx = tempCanvas.getContext('2d');
            
            tempCanvas.width = this.originalImage.width;
            tempCanvas.height = this.originalImage.height;
            
            tempCtx.save();
            
            const cx = tempCanvas.width / 2;
            const cy = tempCanvas.height / 2;
            
            tempCtx.translate(cx, cy);
            tempCtx.rotate(this.currentRotation * Math.PI / 180);
            tempCtx.scale(this.flipHorizontal ? -1 : 1, this.flipVertical ? -1 : 1);
            tempCtx.translate(-cx, -cy);
            tempCtx.drawImage(this.originalImage, 0, 0);
            tempCtx.restore();
            
            canvas.width = cropW;
            canvas.height = cropH;
            
            ctx.drawImage(
                tempCanvas,
                cropX,
                cropY,
                cropW,
                cropH,
                0,
                0,
                cropW,
                cropH
            );
            
            this.croppedImageData = canvas.toDataURL('image/png');
            this.resultImage.src = this.croppedImageData;
            
            this.hideLoading();
            this.showResult();
        }, 100);
    }

    downloadImage() {
        if (!this.croppedImageData) return;
        
        const link = document.createElement('a');
        link.download = 'cropped-image.png';
        link.href = this.croppedImageData;
        link.click();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ImageCropper();
});
