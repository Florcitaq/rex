class TikTokClone {
    constructor() {
        this.currentIndex = 0;
        this.videos = [];
        this.isPlaying = false;
        this.isScrolling = false;
        this.touchStartY = 0;
        this.touchEndY = 0;
        this.scrollThreshold = 50;

        // DOM elements
        this.videoContainer = document.getElementById('videoContainer');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.errorMessage = document.getElementById('errorMessage');
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.progressFill = document.getElementById('progressFill');
        this.videoControls = document.getElementById('videoControls');
        this.navHintTop = document.getElementById('navHintTop');
        this.navHintBottom = document.getElementById('navHintBottom');

        this.init();
    }

    async init() {
        // Load videos from videos.json manifest file
        this.videos = await this.loadVideoManifest();

        this.createVideoElements();
        this.setupEventListeners();
        this.setupOverlayInteractions();
        this.loadVideo(this.currentIndex);
        // Hide nav hints - we have TikTok overlay now
        this.hideNavHints();
    }

    setupOverlayInteractions() {
        // Like button visual feedback
        const likeBtn = document.querySelector('.like-btn');
        if (likeBtn) {
            likeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                likeBtn.classList.toggle('liked');
                const countEl = likeBtn.querySelector('.action-count');
                if (likeBtn.classList.contains('liked')) {
                    countEl.textContent = '1.1k';
                } else {
                    countEl.textContent = '1k';
                }
            });
        }

        // Tab switching visual feedback
        const tabButtons = document.querySelectorAll('.tab-btn');
        tabButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                tabButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        // Bottom nav active state switching
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                navItems.forEach(n => n.classList.remove('active'));
                item.classList.add('active');
            });
        });

        // Prevent overlay buttons from triggering video play/pause
        const overlayButtons = document.querySelectorAll('.tiktok-overlay button');
        overlayButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        });
    }

    async loadVideoManifest() {
        try {
            const response = await fetch('videos/manifest.json');
            if (!response.ok) {
                throw new Error('Failed to load videos/manifest.json');
            }

            const filenames = await response.json();

            // Convert filenames to our video format
            const videos = filenames.map((filename, index) => ({
                src: `videos/${filename}`,
                title: filename.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ").replace(/\b\w/g, l => l.toUpperCase()), // Convert filename to title
                index: index,
                loaded: false,
                failed: false
            }));

            console.log(`Loaded ${videos.length} videos from manifest:`, filenames);
            this.hasLocalVideos = videos.length > 0;
            return videos;

        } catch (error) {
            console.error('Error loading video manifest:', error);

            // Fallback to sample videos if manifest fails to load
            console.log('Falling back to sample videos');
            return [
                { src: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4', title: 'Sample Video 1', index: 0, loaded: false, failed: false },
                { src: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4', title: 'Sample Video 2', index: 1, loaded: false, failed: false },
                { src: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_5mb.mp4', title: 'Sample Video 3', index: 2, loaded: false, failed: false },
                { src: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_10mb.mp4', title: 'Sample Video 4', index: 3, loaded: false, failed: false },
                { src: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_20mb.mp4', title: 'Sample Video 5', index: 4, loaded: false, failed: false }
            ];
        }
    }

    findAnyValidVideo(excludeIndex = -1) {
        // Find any video that hasn't failed to load (excluding the specified index)
        for (let i = 0; i < this.videos.length; i++) {
            if (i !== excludeIndex && !this.videos[i].failed) {
                return i;
            }
        }

        // If no valid videos found, return -1
        return -1;
    }

    hideError() {
        this.errorMessage.classList.remove('show');
    }

    unmuteVideo(videoElement) {
        // Unmute the video after user interaction
        if (videoElement.muted) {
            videoElement.muted = false;
            console.log('Video unmuted after user interaction');
        }
    }

    attemptUnmute(videoElement) {
        // Try to unmute immediately after autoplay starts
        // Some browsers allow this after initial user interaction with the page
        try {
            videoElement.muted = false;
            console.log('Video unmuted automatically after autoplay');
        } catch (error) {
            console.log('Could not unmute automatically, will unmute on user interaction:', error);
            // Keep muted, will unmute on user interaction
        }
    }

    createVideoElements() {
        this.videos.forEach((video, index) => {
            const videoItem = document.createElement('div');
            videoItem.className = 'video-item';
            videoItem.dataset.index = index;

            const videoElement = document.createElement('video');
            videoElement.preload = 'metadata';
            videoElement.playsInline = true;
            videoElement.muted = false; // Start unmuted - autoplay may fail but user can interact
            videoElement.loop = true;

            videoItem.appendChild(videoElement);
            this.videoContainer.appendChild(videoItem);

            // Store reference
            video.element = videoElement;
            video.container = videoItem;
        });
    }

    setupEventListeners() {
        // Mouse wheel navigation
        window.addEventListener('wheel', this.handleWheel.bind(this), { passive: false });

        // Touch events for mobile
        window.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
        window.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        window.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });

        // Keyboard navigation
        window.addEventListener('keydown', this.handleKeydown.bind(this));

        // Video controls
        this.playPauseBtn.addEventListener('click', this.togglePlayPause.bind(this));

        // Video events
        this.videos.forEach(video => {
            const videoEl = video.element;

            videoEl.addEventListener('loadedmetadata', () => {
                this.hideLoading();
            });

            videoEl.addEventListener('error', () => {
                this.showError();
            });

            videoEl.addEventListener('timeupdate', () => {
                this.updateProgress();
            });

            videoEl.addEventListener('ended', () => {
                // Loop the video
                videoEl.currentTime = 0;
                videoEl.play();
            });

            // Click anywhere to play/pause and unmute
            video.container.addEventListener('click', (e) => {
                if (e.target !== this.playPauseBtn) {
                    this.unmuteVideo(videoEl);
                    this.togglePlayPause();
                }
            });
        });

        // Hide nav hints after a delay
        setTimeout(() => {
            this.hideNavHints();
        }, 3000);
    }

    handleWheel(e) {
        e.preventDefault();

        if (this.isScrolling) return;

        const delta = e.deltaY;
        const direction = delta > 0 ? 1 : -1;

        this.navigateToVideo(this.currentIndex + direction);
    }

    handleTouchStart(e) {
        this.touchStartY = e.touches[0].clientY;
    }

    handleTouchMove(e) {
        if (this.isScrolling) return;
        e.preventDefault();
    }

    handleTouchEnd(e) {
        this.touchEndY = e.changedTouches[0].clientY;
        const deltaY = this.touchStartY - this.touchEndY;

        // Unmute current video on touch interaction
        const currentVideo = this.videos[this.currentIndex];
        if (currentVideo && currentVideo.element) {
            this.unmuteVideo(currentVideo.element);
        }

        if (Math.abs(deltaY) > this.scrollThreshold) {
            const direction = deltaY > 0 ? 1 : -1;
            this.navigateToVideo(this.currentIndex + direction);
        }
    }

    handleKeydown(e) {
        switch(e.key) {
            case 'ArrowUp':
                e.preventDefault();
                this.navigateToVideo(this.currentIndex - 1);
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.navigateToVideo(this.currentIndex + 1);
                break;
            case ' ':
                e.preventDefault();
                this.togglePlayPause();
                break;
        }
    }

    navigateToVideo(newIndex) {
        if (this.isScrolling) return;

        // Handle looping: wrap around to the beginning/end
        if (newIndex >= this.videos.length) {
            newIndex = 0; // Loop back to video 1 (index 0)
        } else if (newIndex < 0) {
            newIndex = this.videos.length - 1; // Loop to last video
        }

        // Skip if this video has failed, try to find next valid one
        let attempts = 0;
        const maxAttempts = this.videos.length;

        while (this.videos[newIndex].failed && attempts < maxAttempts) {
            newIndex = (newIndex + 1) % this.videos.length; // Try next video, wrapping around
            attempts++;

            // If we've tried all videos and they're all failed, give up
            if (attempts >= maxAttempts) {
                console.log('All videos failed to load');
                return;
            }
        }

        this.isScrolling = true;

        // Update classes for smooth transition
        const currentVideo = this.videos[this.currentIndex];
        const newVideo = this.videos[newIndex];

        currentVideo.container.classList.remove('active');
        newVideo.container.classList.add('active');

        // Determine animation direction
        const direction = newIndex > this.currentIndex ? 'next' : 'prev';

        // Reset all video positions
        this.videos.forEach(video => {
            video.container.classList.remove('prev', 'next');
        });

        if (direction === 'next') {
            newVideo.container.classList.add('next');
            currentVideo.container.classList.add('prev');
        } else {
            newVideo.container.classList.add('prev');
            currentVideo.container.classList.add('next');
        }

        // Force reflow
        newVideo.container.offsetHeight;

        // Start transition
        newVideo.container.classList.remove('next', 'prev');
        currentVideo.container.classList.add(direction === 'next' ? 'prev' : 'next');

        // Pause current video
        currentVideo.element.pause();

        // Update current index
        this.currentIndex = newIndex;

        // Load and play new video
        this.loadVideo(newIndex);

        // Reset scrolling flag after transition
        setTimeout(() => {
            this.isScrolling = false;
            this.updateVideoClasses();
        }, 300);
    }

    updateVideoClasses() {
        this.videos.forEach((video, index) => {
            video.container.classList.remove('active', 'prev', 'next');
            if (index === this.currentIndex) {
                video.container.classList.add('active');
            } else if (index < this.currentIndex) {
                video.container.classList.add('prev');
            } else {
                video.container.classList.add('next');
            }
        });
    }

    loadVideo(index) {
        const video = this.videos[index];
        if (!video) return;

        this.showLoading();

        const videoEl = video.element;

        // Set video source if not already set
        if (!videoEl.src) {
            videoEl.src = video.src;
        }

        // Add error handler to skip failed videos
        videoEl.onerror = () => {
            console.log(`Failed to load video: ${video.src}`);
            video.failed = true;
            this.hideLoading();

            // Try to find any working video to continue with
            const nextValidIndex = this.findAnyValidVideo(index);
            if (nextValidIndex !== -1 && nextValidIndex !== index) {
                console.log(`Trying alternative video: ${nextValidIndex}`);
                this.navigateToVideo(nextValidIndex);
            } else {
                // No working videos found, show error briefly then hide it
                this.showError();
                setTimeout(() => {
                    this.hideError();
                }, 3000);
            }
        };

        // Mark as loaded when successful and try to play
        videoEl.onloadedmetadata = () => {
            video.loaded = true;
            this.hasLocalVideos = true;
            // Try to play when metadata is loaded
            if (!this.isPlaying && videoEl.readyState >= 2) {
                attemptPlay();
            }
        };

        // Aggressive autoplay - try multiple approaches
        const attemptPlay = () => {
            const playPromise = videoEl.play();

            if (playPromise !== undefined) {
                playPromise.then(() => {
                    this.isPlaying = true;
                    this.updatePlayPauseButton();
                    this.hideLoading();
                    this.showControls();
                    console.log('Video started playing with sound');
                }).catch(error => {
                    console.log('Play failed, trying muted approach:', error);
                    // Try muted first, then unmute after playing
                    videoEl.muted = true;
                    const mutedPlayPromise = videoEl.play();
                    if (mutedPlayPromise !== undefined) {
                        mutedPlayPromise.then(() => {
                            // Successfully playing muted, now unmute
                            setTimeout(() => {
                                videoEl.muted = false;
                                this.isPlaying = true;
                                this.updatePlayPauseButton();
                            }, 100);
                            this.hideLoading();
                            this.showControls();
                            console.log('Video started playing muted, then unmuted');
                        }).catch(mutedError => {
                            console.log('Even muted play failed:', mutedError);
                            this.isPlaying = false;
                            this.updatePlayPauseButton();
                            this.hideLoading();
                            this.showControls();
                        });
                    }
                });
            }
        };

        // Try to play immediately if ready
        if (videoEl.readyState >= 2) {
            attemptPlay();
        }

        // Also try on multiple events for maximum compatibility
        videoEl.oncanplay = () => {
            if (!this.isPlaying) {
                attemptPlay();
            }
        };

        videoEl.onloadeddata = () => {
            if (!this.isPlaying) {
                attemptPlay();
            }
        };

        // Fallback: try after a short delay
        setTimeout(() => {
            if (!this.isPlaying && videoEl.readyState >= 2) {
                attemptPlay();
            }
        }, 500);
    }

    togglePlayPause() {
        const currentVideo = this.videos[this.currentIndex];
        if (!currentVideo) return;

        const videoEl = currentVideo.element;

        // Unmute on play/pause interaction
        this.unmuteVideo(videoEl);

        if (this.isPlaying) {
            videoEl.pause();
            this.isPlaying = false;
        } else {
            // Try to play and handle promise properly
            const playPromise = videoEl.play();
            if (playPromise !== undefined) {
                playPromise.then(() => {
                    this.isPlaying = true;
                }).catch(error => {
                    console.log('Play failed on user interaction:', error);
                    this.isPlaying = false;
                });
            } else {
                this.isPlaying = true;
            }
        }

        this.updatePlayPauseButton();
    }

    updatePlayPauseButton() {
        if (this.isPlaying) {
            this.playPauseBtn.classList.add('playing');
        } else {
            this.playPauseBtn.classList.remove('playing');
        }
    }

    showPlayButton() {
        // Show play button when video is ready but not playing
        this.videoControls.classList.add('show');
        this.playPauseBtn.classList.remove('playing');
    }

    updateProgress() {
        const currentVideo = this.videos[this.currentIndex];
        if (!currentVideo) return;

        const videoEl = currentVideo.element;
        const progress = (videoEl.currentTime / videoEl.duration) * 100;
        this.progressFill.style.width = progress + '%';
    }

    showLoading() {
        this.loadingSpinner.classList.add('show');
        this.errorMessage.classList.remove('show');
    }

    hideLoading() {
        this.loadingSpinner.classList.remove('show');
    }

    showError() {
        this.errorMessage.classList.add('show');
        this.loadingSpinner.classList.remove('show');
    }

    showControls() {
        this.videoControls.classList.add('show');
        setTimeout(() => {
            this.videoControls.classList.remove('show');
        }, 3000);
    }

    showNavHints() {
        this.navHintTop.classList.add('show');
        this.navHintBottom.classList.add('show');
    }

    hideNavHints() {
        this.navHintTop.classList.remove('show');
        this.navHintBottom.classList.remove('show');
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TikTokClone();
});
