const fs = require("fs");
const path = require("path");
const {
  IOSConfig,
  withDangerousMod,
  withXcodeProject,
} = require("expo/config-plugins");

const ALTERNATE_ICON_NAME = "AlanGoLight";
const ALTERNATE_ICON_SOURCE = "assets/light_icon.png";

const ICON_CONTENTS_JSON = {
  images: [
    {
      filename: "App-Icon-1024x1024@1x.png",
      idiom: "universal",
      platform: "ios",
      size: "1024x1024",
    },
  ],
  info: {
    version: 1,
    author: "expo",
  },
};

const ICON_MODULE_OBJC = `#import <React/RCTBridgeModule.h>
#import <UIKit/UIKit.h>

@interface AlanGoIconModule : NSObject <RCTBridgeModule>
@end

@implementation AlanGoIconModule

RCT_EXPORT_MODULE(AlanGoIconModule)

+ (BOOL)requiresMainQueueSetup {
  return NO;
}

RCT_REMAP_METHOD(getAlternateIconName,
                 getAlternateIconNameWithResolver:(RCTPromiseResolveBlock)resolve
                 rejecter:(RCTPromiseRejectBlock)reject)
{
  dispatch_async(dispatch_get_main_queue(), ^{
    UIApplication *app = [UIApplication sharedApplication];
    if (![app supportsAlternateIcons]) {
      resolve([NSNull null]);
      return;
    }
    resolve(app.alternateIconName ?: [NSNull null]);
  });
}

RCT_REMAP_METHOD(setAlternateIconName,
                 setAlternateIconName:(NSString * _Nullable)iconName
                 resolver:(RCTPromiseResolveBlock)resolve
                 rejecter:(RCTPromiseRejectBlock)reject)
{
  dispatch_async(dispatch_get_main_queue(), ^{
    UIApplication *app = [UIApplication sharedApplication];
    if (![app supportsAlternateIcons]) {
      reject(@"UNSUPPORTED", @"Alternate icons are not supported on this device", nil);
      return;
    }
    NSString *target = (iconName != nil && iconName.length > 0) ? iconName : nil;
    [app setAlternateIconName:target completionHandler:^(NSError * _Nullable error) {
      if (error != nil) {
        reject(@"SET_ICON_FAILED", error.localizedDescription, error);
        return;
      }
      resolve(target ?: [NSNull null]);
    }];
  });
}

@end
`;

function withAlternateIconFiles(config) {
  return withDangerousMod(config, [
    "ios",
    (cfg) => {
      const projectName = IOSConfig.XcodeUtils.getProjectName(cfg.modRequest.projectRoot);
      const iosAppDir = path.join(cfg.modRequest.platformProjectRoot, projectName);

      // 1. Add AlanGoLight.appiconset to Images.xcassets
      const srcPng = path.join(cfg.modRequest.projectRoot, ALTERNATE_ICON_SOURCE);
      if (!fs.existsSync(srcPng)) {
        throw new Error(`withAlternateAppIcons: missing ${ALTERNATE_ICON_SOURCE}`);
      }
      const iconSetDir = path.join(iosAppDir, "Images.xcassets", `${ALTERNATE_ICON_NAME}.appiconset`);
      fs.mkdirSync(iconSetDir, { recursive: true });
      fs.copyFileSync(srcPng, path.join(iconSetDir, "App-Icon-1024x1024@1x.png"));
      fs.writeFileSync(
        path.join(iconSetDir, "Contents.json"),
        JSON.stringify(ICON_CONTENTS_JSON, null, 2)
      );

      // 2. Write Objective-C RCTBridgeModule so Settings can switch icons natively
      fs.writeFileSync(path.join(iosAppDir, "AlanGoIconModule.m"), ICON_MODULE_OBJC);
      return cfg;
    },
  ]);
}

function withAlternateIconXcode(config) {
  return withXcodeProject(config, (cfg) => {
    const project = cfg.modResults;
    const projectName = IOSConfig.XcodeUtils.getProjectName(cfg.modRequest.projectRoot);

    IOSConfig.XcodeUtils.addBuildSourceFileToGroup({
      filepath: `${projectName}/AlanGoIconModule.m`,
      groupName: projectName,
      project,
    });

    const configs = project.pbxXCBuildConfigurationSection();
    const version = cfg.version || "1.0.0";
    const buildNumber = cfg.ios?.buildNumber || "1";
    for (const key of Object.keys(configs)) {
      const entry = configs[key];
      if (!entry || typeof entry !== "object" || !entry.buildSettings) continue;
      if (entry.buildSettings.INFOPLIST_FILE) {
        entry.buildSettings.ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES = ALTERNATE_ICON_NAME;
        entry.buildSettings.CURRENT_PROJECT_VERSION = buildNumber;
        entry.buildSettings.MARKETING_VERSION = version;
      }
    }
    return cfg;
  });
}

module.exports = function withAlternateAppIcons(config) {
  config = withAlternateIconFiles(config);
  config = withAlternateIconXcode(config);
  return config;
};
