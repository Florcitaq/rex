class TikTokClone {
    constructor() {
        this.currentIndex = 0;
        this.videos = [];
        this.userInteracted = false;
        this.isScrolling = false;
        this.touchStartY = 0;
        this.touchEndY = 0;
        this.scrollThreshold = 50;
        this.person = {
            username: 'kingslayer',
            avatar: 'K',
            hashtags: '#kingslayer #dota #challenge',
            music: 'Kingslayer Sound'
        };

        // DOM elements
        this.videoContainer = document.getElementById('videoContainer');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.errorMessage = document.getElementById('errorMessage');
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.progressFill = document.getElementById('progressFill');
        this.videoControls = document.getElementById('videoControls');
        this.navHintTop = document.getElementById('navHintTop');
        this.navHintBottom = document.getElementById('navHintBottom');
        this.personUsername = document.getElementById('personUsername');
        this.personAvatar = document.getElementById('personAvatar');
        this.personHashtags = document.getElementById('personHashtags');
        this.personMusic = document.getElementById('personMusic');

        this.init();
    }

    async init() {
        // Load videos from videos.json manifest file
        this.videos = await this.loadVideoManifest();

        this.createVideoElements();
        this.renderPerson();
        this.setupEventListeners();
        this.setupOverlayInteractions();
        this.loadVideo(this.currentIndex);
        // Hide nav hints - we have TikTok overlay now
        this.hideNavHints();
    }

    renderPerson() {
        if (this.personUsername) this.personUsername.textContent = this.person.username;
        if (this.personAvatar) this.personAvatar.textContent = this.person.avatar;
        if (this.personHashtags) this.personHashtags.textContent = this.person.hashtags;
        if (this.personMusic) this.personMusic.textContent = this.person.music;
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
        // Mark that a real user gesture happened, so future autoplay attempts
        // (including on other videos) are allowed to start with sound.
        this.userInteracted = true;
        if (videoElement && videoElement.muted) {
            videoElement.muted = false;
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
            videoElement.muted = true; // Start muted so autoplay is reliable; unmuted once the user interacts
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

        // Any real gesture unlocks sound for the currently playing video,
        // and for every video we autoplay into after this point.
        const markInteracted = () => {
            const currentVideo = this.videos[this.currentIndex];
            if (currentVideo) {
                this.unmuteVideo(currentVideo.element);
            } else {
                this.userInteracted = true;
            }
        };
        window.addEventListener('pointerdown', markInteracted, { once: true });
        window.addEventListener('keydown', markInteracted, { once: true });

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

            // Keep the play/pause button in sync with what the current video
            // is actually doing, instead of tracking a separate flag that can
            // drift out of sync when videos change.
            videoEl.addEventListener('play', () => {
                if (video.index === this.currentIndex) this.updatePlayPauseButton();
            });
            videoEl.addEventListener('pause', () => {
                if (video.index === this.currentIndex) this.updatePlayPauseButton();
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
            if (videoEl.readyState >= 2) {
                attemptPlay();
            }
        };

        // Try to play, matching the current sound state. videoEl.paused flips
        // to false synchronously as soon as play() is called, so checking it
        // here (rather than a separately-tracked flag) keeps repeat triggers
        // below from racing each other or from stalling on a stale flag.
        const attemptPlay = () => {
            if (!videoEl.paused) return;

            videoEl.muted = !this.userInteracted;
            const playPromise = videoEl.play();

            if (playPromise !== undefined) {
                playPromise.then(() => {
                    this.hideLoading();
                    this.showControls();
                }).catch(error => {
                    console.log('Play failed:', error);
                    if (!videoEl.muted) {
                        // Sound-on autoplay was blocked; retry muted so the
                        // video still plays. It'll get unmuted on the next
                        // user interaction.
                        videoEl.muted = true;
                        videoEl.play().catch(mutedError => {
                            console.log('Muted play also failed:', mutedError);
                        });
                    }
                    this.hideLoading();
                    this.showControls();
                });
            }
        };

        // Try to play immediately if ready
        if (videoEl.readyState >= 2) {
            attemptPlay();
        }

        // Also try on multiple events for maximum compatibility
        videoEl.oncanplay = attemptPlay;
        videoEl.onloadeddata = attemptPlay;

        // Fallback: try after a short delay
        setTimeout(() => {
            if (videoEl.readyState >= 2) {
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

        if (videoEl.paused) {
            const playPromise = videoEl.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.log('Play failed on user interaction:', error);
                    this.updatePlayPauseButton();
                });
            }
        } else {
            videoEl.pause();
        }

        this.updatePlayPauseButton();
    }

    updatePlayPauseButton() {
        const currentVideo = this.videos[this.currentIndex];
        const isPlaying = !!(currentVideo && currentVideo.element && !currentVideo.element.paused);
        this.playPauseBtn.classList.toggle('playing', isPlaying);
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
