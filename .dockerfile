FROM openjdk:17-jdk
ENV ANDROID_SDK_ROOT /sdk

# Install Android SDK Command Line Tools
RUN mkdir -p /sdk/cmdline-tools/latest \
    && wget -q https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip -O /tmp/tools.zip \
    && unzip /tmp/tools.zip -d /sdk/cmdline-tools/latest \
    && rm /tmp/tools.zip

ENV PATH $PATH:/sdk/cmdline-tools/latest/bin:/sdk/platform-tools

# Accept licenses and install build tools/platforms
RUN yes | sdkmanager --licenses \
    && sdkmanager "platform-tools" "platforms;android-36" "build-tools;35.0.0"

WORKDIR /app
