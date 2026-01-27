import { invoke } from "@tauri-apps/api/core";
import type {
  SkillInfo,
  RecommendedSkills,
  InstalledSkill,
} from "@/types";

/**
 * 获取技能排行榜
 */
export async function getSkillsLeaderboard(): Promise<SkillInfo[]> {
  try {
    const result = await invoke<SkillInfo[]>("skills_market_leaderboard");
    return result;
  } catch (error) {
    console.error("Failed to fetch skills leaderboard:", error);
    throw error;
  }
}

/**
 * 获取推荐技能（基于项目类型）
 */
export async function getRecommendedSkills(
  targetPath: string
): Promise<RecommendedSkills> {
  try {
    const result = await invoke<RecommendedSkills>("skills_market_recommend", {
      targetPath,
    });
    return result;
  } catch (error) {
    console.error("Failed to get recommended skills:", error);
    throw error;
  }
}

/**
 * 安装技能
 */
export async function installSkill(skillName: string): Promise<string> {
  try {
    const result = await invoke<string>("skills_install", {
      skillName,
    });
    return result;
  } catch (error) {
    console.error("Failed to install skill:", error);
    throw error;
  }
}

/**
 * 列出已安装的技能
 */
export async function listInstalledSkills(
  targetPath: string
): Promise<InstalledSkill[]> {
  try {
    const result = await invoke<InstalledSkill[]>("skills_list", {
      targetPath,
    });
    return result;
  } catch (error) {
    console.error("Failed to list installed skills:", error);
    throw error;
  }
}

/**
 * 卸载技能
 */
export async function uninstallSkill(
  targetPath: string,
  skillName: string
): Promise<string> {
  try {
    const result = await invoke<string>("skills_uninstall", {
      targetPath,
      skillName,
    });
    return result;
  } catch (error) {
    console.error("Failed to uninstall skill:", error);
    throw error;
  }
}
