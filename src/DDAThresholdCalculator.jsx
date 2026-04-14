import { useState, useCallback, useRef, useEffect } from "react";

// ─── Utility helpers ───
const parseCSV = (text) => {
  const lines = text.trim().split("\n").filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const vals = line.split(",").map((v) => v.trim());
    const obj = {};
    headers.forEach((h, i) => {
      const num = parseFloat(vals[i]);
      obj[h] = isNaN(num) ? vals[i] : num;
    });
    return obj;
  });
};

const round2 = (v) => Math.round(v * 100) / 100;
const clampMin = (v, min = 1) => Math.max(min, v);

// ═══════════════════════════════════════════════════════════
// EMBEDDED TIER DATA
// ═══════════════════════════════════════════════════════════

const TIER_DATA = {
  "Tier 1": {
    iapStrugglers: [
      {level:1,iap_struggler_count:177,iap_struggler_avg_play:2.03,iap_struggler_median_play:2},
      {level:2,iap_struggler_count:455,iap_struggler_avg_play:2.16,iap_struggler_median_play:2},
      {level:3,iap_struggler_count:602,iap_struggler_avg_play:2.2,iap_struggler_median_play:2},
      {level:4,iap_struggler_count:773,iap_struggler_avg_play:2.14,iap_struggler_median_play:2},
      {level:5,iap_struggler_count:650,iap_struggler_avg_play:2.25,iap_struggler_median_play:2},
      {level:6,iap_struggler_count:1684,iap_struggler_avg_play:2.37,iap_struggler_median_play:2},
      {level:7,iap_struggler_count:2218,iap_struggler_avg_play:2.65,iap_struggler_median_play:2},
      {level:8,iap_struggler_count:3952,iap_struggler_avg_play:8.49,iap_struggler_median_play:6},
      {level:9,iap_struggler_count:3885,iap_struggler_avg_play:2.79,iap_struggler_median_play:2},
      {level:10,iap_struggler_count:3871,iap_struggler_avg_play:5.39,iap_struggler_median_play:4},
      {level:11,iap_struggler_count:5886,iap_struggler_avg_play:22.35,iap_struggler_median_play:16},
      {level:12,iap_struggler_count:5316,iap_struggler_avg_play:46.4,iap_struggler_median_play:32},
      {level:13,iap_struggler_count:856,iap_struggler_avg_play:2.48,iap_struggler_median_play:2},
      {level:14,iap_struggler_count:2274,iap_struggler_avg_play:2.4,iap_struggler_median_play:2},
      {level:15,iap_struggler_count:4084,iap_struggler_avg_play:2.9,iap_struggler_median_play:2},
      {level:16,iap_struggler_count:4826,iap_struggler_avg_play:23.72,iap_struggler_median_play:17},
      {level:17,iap_struggler_count:1551,iap_struggler_avg_play:2.56,iap_struggler_median_play:2},
      {level:18,iap_struggler_count:4972,iap_struggler_avg_play:3.5,iap_struggler_median_play:3},
      {level:19,iap_struggler_count:5045,iap_struggler_avg_play:30.7,iap_struggler_median_play:19},
      {level:20,iap_struggler_count:633,iap_struggler_avg_play:2.26,iap_struggler_median_play:2},
    ],
    iapUsers: [
      {level:1,total_iap_users:15631,iap_avg_play:1.01,iap_median_play:1},
      {level:2,total_iap_users:15600,iap_avg_play:1.03,iap_median_play:1},
      {level:3,total_iap_users:15547,iap_avg_play:1.05,iap_median_play:1},
      {level:4,total_iap_users:15529,iap_avg_play:1.06,iap_median_play:1},
      {level:5,total_iap_users:15500,iap_avg_play:1.05,iap_median_play:1},
      {level:6,total_iap_users:15481,iap_avg_play:1.15,iap_median_play:1},
      {level:7,total_iap_users:15441,iap_avg_play:1.23,iap_median_play:1},
      {level:8,total_iap_users:15475,iap_avg_play:3.03,iap_median_play:1},
      {level:9,total_iap_users:15351,iap_avg_play:1.45,iap_median_play:1},
      {level:10,total_iap_users:15345,iap_avg_play:2.29,iap_median_play:1},
      {level:11,total_iap_users:15354,iap_avg_play:10.1,iap_median_play:4},
      {level:12,total_iap_users:15075,iap_avg_play:18.86,iap_median_play:7},
      {level:13,total_iap_users:13843,iap_avg_play:1.09,iap_median_play:1},
      {level:14,total_iap_users:13771,iap_avg_play:1.23,iap_median_play:1},
      {level:15,total_iap_users:13675,iap_avg_play:1.57,iap_median_play:1},
      {level:16,total_iap_users:13625,iap_avg_play:9.68,iap_median_play:3},
      {level:17,total_iap_users:12834,iap_avg_play:1.19,iap_median_play:1},
      {level:18,total_iap_users:12775,iap_avg_play:1.97,iap_median_play:1},
      {level:19,total_iap_users:12707,iap_avg_play:13.65,iap_median_play:4},
      {level:20,total_iap_users:11575,iap_avg_play:1.07,iap_median_play:1},
    ],
    strugglerDrop: [
      {level:1,total_user:189444,avg_play_total_user:1.02,median_play_total_user:1,struggler_drop_count:177,struggler_drop_avg_play:2.19,struggler_drop_median_play:2},
      {level:2,total_user:186307,avg_play_total_user:1.07,median_play_total_user:1,struggler_drop_count:1740,struggler_drop_avg_play:3.3,struggler_drop_median_play:2},
      {level:3,total_user:175954,avg_play_total_user:1.08,median_play_total_user:1,struggler_drop_count:1172,struggler_drop_avg_play:2.88,struggler_drop_median_play:2},
      {level:4,total_user:169477,avg_play_total_user:1.08,median_play_total_user:1,struggler_drop_count:929,struggler_drop_avg_play:2.49,struggler_drop_median_play:2},
      {level:5,total_user:163335,avg_play_total_user:1.08,median_play_total_user:1,struggler_drop_count:758,struggler_drop_avg_play:2.64,struggler_drop_median_play:2},
      {level:6,total_user:156864,avg_play_total_user:1.2,median_play_total_user:1,struggler_drop_count:1384,struggler_drop_avg_play:2.76,struggler_drop_median_play:2},
      {level:7,total_user:150436,avg_play_total_user:1.31,median_play_total_user:1,struggler_drop_count:1883,struggler_drop_avg_play:3.3,struggler_drop_median_play:2},
      {level:8,total_user:144832,avg_play_total_user:2.84,median_play_total_user:1,struggler_drop_count:4382,struggler_drop_avg_play:7.66,struggler_drop_median_play:5},
      {level:9,total_user:134706,avg_play_total_user:1.43,median_play_total_user:1,struggler_drop_count:1523,struggler_drop_avg_play:3.28,struggler_drop_median_play:2},
      {level:10,total_user:130347,avg_play_total_user:2.12,median_play_total_user:1,struggler_drop_count:2169,struggler_drop_avg_play:5.5,struggler_drop_median_play:4},
      {level:11,total_user:123992,avg_play_total_user:7.3,median_play_total_user:2,struggler_drop_count:4879,struggler_drop_avg_play:21.86,struggler_drop_median_play:15},
      {level:12,total_user:111381,avg_play_total_user:13.24,median_play_total_user:2,struggler_drop_count:6796,struggler_drop_avg_play:54.83,struggler_drop_median_play:35},
      {level:13,total_user:94167,avg_play_total_user:1.11,median_play_total_user:1,struggler_drop_count:248,struggler_drop_avg_play:3.52,struggler_drop_median_play:2},
      {level:14,total_user:92939,avg_play_total_user:1.23,median_play_total_user:1,struggler_drop_count:374,struggler_drop_avg_play:2.76,struggler_drop_median_play:2},
      {level:15,total_user:91489,avg_play_total_user:1.55,median_play_total_user:1,struggler_drop_count:667,struggler_drop_avg_play:3.46,struggler_drop_median_play:2},
      {level:16,total_user:90188,avg_play_total_user:6.05,median_play_total_user:2,struggler_drop_count:2351,struggler_drop_avg_play:24.99,struggler_drop_median_play:16},
      {level:17,total_user:84022,avg_play_total_user:1.2,median_play_total_user:1,struggler_drop_count:239,struggler_drop_avg_play:2.99,struggler_drop_median_play:2},
      {level:18,total_user:83160,avg_play_total_user:1.72,median_play_total_user:1,struggler_drop_count:740,struggler_drop_avg_play:3.47,struggler_drop_median_play:3},
      {level:19,total_user:82007,avg_play_total_user:7.79,median_play_total_user:2,struggler_drop_count:2694,struggler_drop_avg_play:34.36,struggler_drop_median_play:19},
      {level:20,total_user:75394,avg_play_total_user:1.09,median_play_total_user:1,struggler_drop_count:5087,struggler_drop_avg_play:2.3,struggler_drop_median_play:2},
    ],
  },
  "Tier 2": {
    iapStrugglers: [
      {level:1,iap_struggler_count:39,iap_struggler_avg_play:2.0,iap_struggler_median_play:2},
      {level:2,iap_struggler_count:110,iap_struggler_avg_play:2.07,iap_struggler_median_play:2},
      {level:3,iap_struggler_count:156,iap_struggler_avg_play:2.13,iap_struggler_median_play:2},
      {level:4,iap_struggler_count:181,iap_struggler_avg_play:2.14,iap_struggler_median_play:2},
      {level:5,iap_struggler_count:178,iap_struggler_avg_play:2.24,iap_struggler_median_play:2},
      {level:6,iap_struggler_count:450,iap_struggler_avg_play:2.4,iap_struggler_median_play:2},
      {level:7,iap_struggler_count:571,iap_struggler_avg_play:2.57,iap_struggler_median_play:2},
      {level:8,iap_struggler_count:1062,iap_struggler_avg_play:8.03,iap_struggler_median_play:6},
      {level:9,iap_struggler_count:982,iap_struggler_avg_play:2.74,iap_struggler_median_play:2},
      {level:10,iap_struggler_count:1112,iap_struggler_avg_play:5.2,iap_struggler_median_play:4},
      {level:11,iap_struggler_count:1765,iap_struggler_avg_play:24.06,iap_struggler_median_play:17},
      {level:12,iap_struggler_count:1763,iap_struggler_avg_play:52.1,iap_struggler_median_play:35},
      {level:13,iap_struggler_count:213,iap_struggler_avg_play:2.65,iap_struggler_median_play:2},
      {level:14,iap_struggler_count:650,iap_struggler_avg_play:2.43,iap_struggler_median_play:2},
      {level:15,iap_struggler_count:1186,iap_struggler_avg_play:2.87,iap_struggler_median_play:2},
      {level:16,iap_struggler_count:1521,iap_struggler_avg_play:23.55,iap_struggler_median_play:17},
      {level:17,iap_struggler_count:358,iap_struggler_avg_play:2.67,iap_struggler_median_play:2},
      {level:18,iap_struggler_count:1469,iap_struggler_avg_play:3.52,iap_struggler_median_play:3},
      {level:19,iap_struggler_count:1388,iap_struggler_avg_play:36.56,iap_struggler_median_play:23},
      {level:20,iap_struggler_count:164,iap_struggler_avg_play:2.49,iap_struggler_median_play:2},
    ],
    iapUsers: [
      {level:1,total_iap_users:4111,iap_avg_play:1.01,iap_median_play:1},
      {level:2,total_iap_users:4106,iap_avg_play:1.03,iap_median_play:1},
      {level:3,total_iap_users:4092,iap_avg_play:1.04,iap_median_play:1},
      {level:4,total_iap_users:4096,iap_avg_play:1.05,iap_median_play:1},
      {level:5,total_iap_users:4093,iap_avg_play:1.05,iap_median_play:1},
      {level:6,total_iap_users:4091,iap_avg_play:1.15,iap_median_play:1},
      {level:7,total_iap_users:4085,iap_avg_play:1.22,iap_median_play:1},
      {level:8,total_iap_users:4093,iap_avg_play:2.95,iap_median_play:1},
      {level:9,total_iap_users:4074,iap_avg_play:1.42,iap_median_play:1},
      {level:10,total_iap_users:4080,iap_avg_play:2.33,iap_median_play:1},
      {level:11,total_iap_users:4088,iap_avg_play:11.89,iap_median_play:6},
      {level:12,total_iap_users:4021,iap_avg_play:25.46,iap_median_play:11},
      {level:13,total_iap_users:3644,iap_avg_play:1.1,iap_median_play:1},
      {level:14,total_iap_users:3626,iap_avg_play:1.26,iap_median_play:1},
      {level:15,total_iap_users:3604,iap_avg_play:1.61,iap_median_play:1},
      {level:16,total_iap_users:3594,iap_avg_play:11.17,iap_median_play:4},
      {level:17,total_iap_users:3345,iap_avg_play:1.18,iap_median_play:1},
      {level:18,total_iap_users:3330,iap_avg_play:2.11,iap_median_play:1},
      {level:19,total_iap_users:3305,iap_avg_play:17.02,iap_median_play:6},
      {level:20,total_iap_users:2994,iap_avg_play:1.08,iap_median_play:1},
    ],
    strugglerDrop: [
      {level:1,total_user:64462,avg_play_total_user:1.02,median_play_total_user:1,struggler_drop_count:55,struggler_drop_avg_play:2.09,struggler_drop_median_play:2},
      {level:2,total_user:63466,avg_play_total_user:1.06,median_play_total_user:1,struggler_drop_count:523,struggler_drop_avg_play:3.08,struggler_drop_median_play:2},
      {level:3,total_user:59716,avg_play_total_user:1.08,median_play_total_user:1,struggler_drop_count:338,struggler_drop_avg_play:2.6,struggler_drop_median_play:2},
      {level:4,total_user:57485,avg_play_total_user:1.08,median_play_total_user:1,struggler_drop_count:292,struggler_drop_avg_play:2.63,struggler_drop_median_play:2},
      {level:5,total_user:55377,avg_play_total_user:1.07,median_play_total_user:1,struggler_drop_count:216,struggler_drop_avg_play:2.42,struggler_drop_median_play:2},
      {level:6,total_user:53241,avg_play_total_user:1.21,median_play_total_user:1,struggler_drop_count:480,struggler_drop_avg_play:2.83,struggler_drop_median_play:2},
      {level:7,total_user:51026,avg_play_total_user:1.28,median_play_total_user:1,struggler_drop_count:534,struggler_drop_avg_play:3.08,struggler_drop_median_play:2},
      {level:8,total_user:49234,avg_play_total_user:2.7,median_play_total_user:1,struggler_drop_count:1342,struggler_drop_avg_play:7.51,struggler_drop_median_play:5},
      {level:9,total_user:46000,avg_play_total_user:1.37,median_play_total_user:1,struggler_drop_count:442,struggler_drop_avg_play:3.22,struggler_drop_median_play:2},
      {level:10,total_user:44637,avg_play_total_user:2.06,median_play_total_user:1,struggler_drop_count:693,struggler_drop_avg_play:5.54,struggler_drop_median_play:4},
      {level:11,total_user:42585,avg_play_total_user:7.17,median_play_total_user:2,struggler_drop_count:1649,struggler_drop_avg_play:22.59,struggler_drop_median_play:16},
      {level:12,total_user:38436,avg_play_total_user:14.67,median_play_total_user:3,struggler_drop_count:2670,struggler_drop_avg_play:59.96,struggler_drop_median_play:39},
      {level:13,total_user:31985,avg_play_total_user:1.12,median_play_total_user:1,struggler_drop_count:83,struggler_drop_avg_play:3.51,struggler_drop_median_play:2},
      {level:14,total_user:31621,avg_play_total_user:1.24,median_play_total_user:1,struggler_drop_count:118,struggler_drop_avg_play:3.13,struggler_drop_median_play:2},
      {level:15,total_user:31146,avg_play_total_user:1.53,median_play_total_user:1,struggler_drop_count:235,struggler_drop_avg_play:3.31,struggler_drop_median_play:2},
      {level:16,total_user:30722,avg_play_total_user:6.41,median_play_total_user:2,struggler_drop_count:852,struggler_drop_avg_play:24.84,struggler_drop_median_play:15},
      {level:17,total_user:28534,avg_play_total_user:1.18,median_play_total_user:1,struggler_drop_count:85,struggler_drop_avg_play:2.78,struggler_drop_median_play:2},
      {level:18,total_user:28288,avg_play_total_user:1.77,median_play_total_user:1,struggler_drop_count:256,struggler_drop_avg_play:3.5,struggler_drop_median_play:3},
      {level:19,total_user:27883,avg_play_total_user:8.09,median_play_total_user:2,struggler_drop_count:954,struggler_drop_avg_play:37.83,struggler_drop_median_play:23},
      {level:20,total_user:25539,avg_play_total_user:1.1,median_play_total_user:1,struggler_drop_count:1952,struggler_drop_avg_play:2.36,struggler_drop_median_play:2},
    ],
  },
  "Tier 3": {
    iapStrugglers: [
      {level:1,iap_struggler_count:45,iap_struggler_avg_play:2.04,iap_struggler_median_play:2},
      {level:2,iap_struggler_count:105,iap_struggler_avg_play:2.25,iap_struggler_median_play:2},
      {level:3,iap_struggler_count:123,iap_struggler_avg_play:2.2,iap_struggler_median_play:2},
      {level:4,iap_struggler_count:147,iap_struggler_avg_play:2.17,iap_struggler_median_play:2},
      {level:5,iap_struggler_count:147,iap_struggler_avg_play:2.14,iap_struggler_median_play:2},
      {level:6,iap_struggler_count:400,iap_struggler_avg_play:2.36,iap_struggler_median_play:2},
      {level:7,iap_struggler_count:475,iap_struggler_avg_play:2.48,iap_struggler_median_play:2},
      {level:8,iap_struggler_count:891,iap_struggler_avg_play:8.79,iap_struggler_median_play:6},
      {level:9,iap_struggler_count:870,iap_struggler_avg_play:2.73,iap_struggler_median_play:2},
      {level:10,iap_struggler_count:1571,iap_struggler_avg_play:4.0,iap_struggler_median_play:3},
      {level:11,iap_struggler_count:1768,iap_struggler_avg_play:23.11,iap_struggler_median_play:16},
      {level:12,iap_struggler_count:1906,iap_struggler_avg_play:49.85,iap_struggler_median_play:33},
      {level:13,iap_struggler_count:170,iap_struggler_avg_play:2.71,iap_struggler_median_play:2},
      {level:14,iap_struggler_count:554,iap_struggler_avg_play:2.53,iap_struggler_median_play:2},
      {level:15,iap_struggler_count:1009,iap_struggler_avg_play:2.86,iap_struggler_median_play:2},
      {level:16,iap_struggler_count:1453,iap_struggler_avg_play:24.62,iap_struggler_median_play:17},
      {level:17,iap_struggler_count:294,iap_struggler_avg_play:2.58,iap_struggler_median_play:2},
      {level:18,iap_struggler_count:1232,iap_struggler_avg_play:3.63,iap_struggler_median_play:3},
      {level:19,iap_struggler_count:1414,iap_struggler_avg_play:35.59,iap_struggler_median_play:21},
      {level:20,iap_struggler_count:149,iap_struggler_avg_play:2.32,iap_struggler_median_play:2},
    ],
    iapUsers: [
      {level:1,total_iap_users:3385,iap_avg_play:1.01,iap_median_play:1},
      {level:2,total_iap_users:3377,iap_avg_play:1.04,iap_median_play:1},
      {level:3,total_iap_users:3373,iap_avg_play:1.04,iap_median_play:1},
      {level:4,total_iap_users:3368,iap_avg_play:1.05,iap_median_play:1},
      {level:5,total_iap_users:3359,iap_avg_play:1.05,iap_median_play:1},
      {level:6,total_iap_users:3357,iap_avg_play:1.16,iap_median_play:1},
      {level:7,total_iap_users:3352,iap_avg_play:1.21,iap_median_play:1},
      {level:8,total_iap_users:3365,iap_avg_play:3.19,iap_median_play:1},
      {level:9,total_iap_users:3339,iap_avg_play:1.45,iap_median_play:1},
      {level:10,total_iap_users:3353,iap_avg_play:2.4,iap_median_play:1},
      {level:11,total_iap_users:3339,iap_avg_play:13.18,iap_median_play:6},
      {level:12,total_iap_users:3271,iap_avg_play:30.52,iap_median_play:15},
      {level:13,total_iap_users:2899,iap_avg_play:1.1,iap_median_play:1},
      {level:14,total_iap_users:2892,iap_avg_play:1.29,iap_median_play:1},
      {level:15,total_iap_users:2871,iap_avg_play:1.65,iap_median_play:1},
      {level:16,total_iap_users:2877,iap_avg_play:13.42,iap_median_play:6},
      {level:17,total_iap_users:2641,iap_avg_play:1.17,iap_median_play:1},
      {level:18,total_iap_users:2636,iap_avg_play:2.23,iap_median_play:1},
      {level:19,total_iap_users:2615,iap_avg_play:20.31,iap_median_play:8},
      {level:20,total_iap_users:2310,iap_avg_play:1.08,iap_median_play:1},
    ],
    strugglerDrop: [
      {level:1,total_user:122041,avg_play_total_user:1.02,median_play_total_user:1,struggler_drop_count:128,struggler_drop_avg_play:2.22,struggler_drop_median_play:2},
      {level:2,total_user:119542,avg_play_total_user:1.08,median_play_total_user:1,struggler_drop_count:1143,struggler_drop_avg_play:3.21,struggler_drop_median_play:2},
      {level:3,total_user:111570,avg_play_total_user:1.1,median_play_total_user:1,struggler_drop_count:858,struggler_drop_avg_play:2.8,struggler_drop_median_play:2},
      {level:4,total_user:106244,avg_play_total_user:1.09,median_play_total_user:1,struggler_drop_count:583,struggler_drop_avg_play:2.69,struggler_drop_median_play:2},
      {level:5,total_user:101766,avg_play_total_user:1.08,median_play_total_user:1,struggler_drop_count:573,struggler_drop_avg_play:2.61,struggler_drop_median_play:2},
      {level:6,total_user:97087,avg_play_total_user:1.22,median_play_total_user:1,struggler_drop_count:982,struggler_drop_avg_play:2.77,struggler_drop_median_play:2},
      {level:7,total_user:92377,avg_play_total_user:1.27,median_play_total_user:1,struggler_drop_count:1021,struggler_drop_avg_play:2.95,struggler_drop_median_play:2},
      {level:8,total_user:88882,avg_play_total_user:2.48,median_play_total_user:1,struggler_drop_count:2230,struggler_drop_avg_play:7.36,struggler_drop_median_play:5},
      {level:9,total_user:82698,avg_play_total_user:1.32,median_play_total_user:1,struggler_drop_count:675,struggler_drop_avg_play:3.04,struggler_drop_median_play:2},
      {level:10,total_user:80516,avg_play_total_user:1.93,median_play_total_user:1,struggler_drop_count:2078,struggler_drop_avg_play:3.75,struggler_drop_median_play:3},
      {level:11,total_user:77133,avg_play_total_user:5.88,median_play_total_user:2,struggler_drop_count:3162,struggler_drop_avg_play:19.38,struggler_drop_median_play:13},
      {level:12,total_user:70097,avg_play_total_user:10.92,median_play_total_user:2,struggler_drop_count:4751,struggler_drop_avg_play:48.01,struggler_drop_median_play:29},
      {level:13,total_user:59029,avg_play_total_user:1.13,median_play_total_user:1,struggler_drop_count:153,struggler_drop_avg_play:4.01,struggler_drop_median_play:2},
      {level:14,total_user:58199,avg_play_total_user:1.25,median_play_total_user:1,struggler_drop_count:286,struggler_drop_avg_play:2.98,struggler_drop_median_play:2},
      {level:15,total_user:57118,avg_play_total_user:1.52,median_play_total_user:1,struggler_drop_count:455,struggler_drop_avg_play:3.0,struggler_drop_median_play:2},
      {level:16,total_user:56616,avg_play_total_user:5.21,median_play_total_user:2,struggler_drop_count:1567,struggler_drop_avg_play:20.34,struggler_drop_median_play:13},
      {level:17,total_user:52388,avg_play_total_user:1.18,median_play_total_user:1,struggler_drop_count:179,struggler_drop_avg_play:2.93,struggler_drop_median_play:2},
      {level:18,total_user:51934,avg_play_total_user:1.73,median_play_total_user:1,struggler_drop_count:603,struggler_drop_avg_play:3.39,struggler_drop_median_play:3},
      {level:19,total_user:51141,avg_play_total_user:6.37,median_play_total_user:2,struggler_drop_count:1743,struggler_drop_avg_play:28.15,struggler_drop_median_play:15},
      {level:20,total_user:46792,avg_play_total_user:1.11,median_play_total_user:1,struggler_drop_count:3886,struggler_drop_avg_play:2.3,struggler_drop_median_play:2},
    ],
  },
  "Tier 4": {
    iapStrugglers: [
      {level:1,iap_struggler_count:3,iap_struggler_avg_play:2.0,iap_struggler_median_play:2},
      {level:2,iap_struggler_count:6,iap_struggler_avg_play:2.0,iap_struggler_median_play:2},
      {level:3,iap_struggler_count:10,iap_struggler_avg_play:2.0,iap_struggler_median_play:2},
      {level:4,iap_struggler_count:4,iap_struggler_avg_play:3.0,iap_struggler_median_play:3},
      {level:5,iap_struggler_count:10,iap_struggler_avg_play:2.1,iap_struggler_median_play:2},
      {level:6,iap_struggler_count:18,iap_struggler_avg_play:2.67,iap_struggler_median_play:2},
      {level:7,iap_struggler_count:22,iap_struggler_avg_play:2.77,iap_struggler_median_play:2},
      {level:8,iap_struggler_count:45,iap_struggler_avg_play:9.27,iap_struggler_median_play:6},
      {level:9,iap_struggler_count:44,iap_struggler_avg_play:2.5,iap_struggler_median_play:2},
      {level:10,iap_struggler_count:72,iap_struggler_avg_play:3.96,iap_struggler_median_play:3},
      {level:11,iap_struggler_count:99,iap_struggler_avg_play:18.78,iap_struggler_median_play:13},
      {level:12,iap_struggler_count:103,iap_struggler_avg_play:42.84,iap_struggler_median_play:30},
      {level:13,iap_struggler_count:12,iap_struggler_avg_play:2.17,iap_struggler_median_play:2},
      {level:14,iap_struggler_count:20,iap_struggler_avg_play:2.65,iap_struggler_median_play:2},
      {level:15,iap_struggler_count:53,iap_struggler_avg_play:2.91,iap_struggler_median_play:2},
      {level:16,iap_struggler_count:85,iap_struggler_avg_play:18.0,iap_struggler_median_play:13},
      {level:17,iap_struggler_count:11,iap_struggler_avg_play:2.27,iap_struggler_median_play:2},
      {level:18,iap_struggler_count:65,iap_struggler_avg_play:3.29,iap_struggler_median_play:2},
      {level:19,iap_struggler_count:84,iap_struggler_avg_play:26.71,iap_struggler_median_play:16},
      {level:20,iap_struggler_count:7,iap_struggler_avg_play:2.57,iap_struggler_median_play:2},
    ],
    iapUsers: [
      {level:1,total_iap_users:185,iap_avg_play:1.02,iap_median_play:1},
      {level:2,total_iap_users:185,iap_avg_play:1.03,iap_median_play:1},
      {level:3,total_iap_users:185,iap_avg_play:1.05,iap_median_play:1},
      {level:4,total_iap_users:184,iap_avg_play:1.04,iap_median_play:1},
      {level:5,total_iap_users:185,iap_avg_play:1.05,iap_median_play:1},
      {level:6,total_iap_users:185,iap_avg_play:1.16,iap_median_play:1},
      {level:7,total_iap_users:186,iap_avg_play:1.21,iap_median_play:1},
      {level:8,total_iap_users:186,iap_avg_play:3.12,iap_median_play:1},
      {level:9,total_iap_users:185,iap_avg_play:1.36,iap_median_play:1},
      {level:10,total_iap_users:183,iap_avg_play:2.16,iap_median_play:1},
      {level:11,total_iap_users:185,iap_avg_play:10.85,iap_median_play:5},
      {level:12,total_iap_users:186,iap_avg_play:24.79,iap_median_play:10},
      {level:13,total_iap_users:169,iap_avg_play:1.08,iap_median_play:1},
      {level:14,total_iap_users:167,iap_avg_play:1.2,iap_median_play:1},
      {level:15,total_iap_users:168,iap_avg_play:1.6,iap_median_play:1},
      {level:16,total_iap_users:169,iap_avg_play:9.88,iap_median_play:5},
      {level:17,total_iap_users:160,iap_avg_play:1.09,iap_median_play:1},
      {level:18,total_iap_users:159,iap_avg_play:1.94,iap_median_play:1},
      {level:19,total_iap_users:161,iap_avg_play:14.75,iap_median_play:5},
      {level:20,total_iap_users:147,iap_avg_play:1.07,iap_median_play:1},
    ],
    strugglerDrop: [
      {level:1,total_user:13691,avg_play_total_user:1.03,median_play_total_user:1,struggler_drop_count:19,struggler_drop_avg_play:2.05,struggler_drop_median_play:2},
      {level:2,total_user:13369,avg_play_total_user:1.1,median_play_total_user:1,struggler_drop_count:191,struggler_drop_avg_play:3.41,struggler_drop_median_play:2},
      {level:3,total_user:12337,avg_play_total_user:1.12,median_play_total_user:1,struggler_drop_count:116,struggler_drop_avg_play:2.97,struggler_drop_median_play:2},
      {level:4,total_user:11620,avg_play_total_user:1.09,median_play_total_user:1,struggler_drop_count:75,struggler_drop_avg_play:2.67,struggler_drop_median_play:2},
      {level:5,total_user:11013,avg_play_total_user:1.1,median_play_total_user:1,struggler_drop_count:68,struggler_drop_avg_play:2.6,struggler_drop_median_play:2},
      {level:6,total_user:10440,avg_play_total_user:1.25,median_play_total_user:1,struggler_drop_count:105,struggler_drop_avg_play:2.62,struggler_drop_median_play:2},
      {level:7,total_user:9902,avg_play_total_user:1.27,median_play_total_user:1,struggler_drop_count:87,struggler_drop_avg_play:3.0,struggler_drop_median_play:2},
      {level:8,total_user:9583,avg_play_total_user:2.25,median_play_total_user:1,struggler_drop_count:190,struggler_drop_avg_play:6.72,struggler_drop_median_play:5},
      {level:9,total_user:8942,avg_play_total_user:1.25,median_play_total_user:1,struggler_drop_count:52,struggler_drop_avg_play:3.31,struggler_drop_median_play:2},
      {level:10,total_user:8718,avg_play_total_user:1.77,median_play_total_user:1,struggler_drop_count:170,struggler_drop_avg_play:3.58,struggler_drop_median_play:3},
      {level:11,total_user:8406,avg_play_total_user:4.18,median_play_total_user:2,struggler_drop_count:193,struggler_drop_avg_play:13.4,struggler_drop_median_play:8},
      {level:12,total_user:7832,avg_play_total_user:7.16,median_play_total_user:2,struggler_drop_count:286,struggler_drop_avg_play:48.52,struggler_drop_median_play:27},
      {level:13,total_user:6988,avg_play_total_user:1.12,median_play_total_user:1,struggler_drop_count:12,struggler_drop_avg_play:2.25,struggler_drop_median_play:2},
      {level:14,total_user:6868,avg_play_total_user:1.25,median_play_total_user:1,struggler_drop_count:43,struggler_drop_avg_play:2.6,struggler_drop_median_play:2},
      {level:15,total_user:6749,avg_play_total_user:1.49,median_play_total_user:1,struggler_drop_count:57,struggler_drop_avg_play:2.68,struggler_drop_median_play:2},
      {level:16,total_user:6693,avg_play_total_user:4.3,median_play_total_user:2,struggler_drop_count:176,struggler_drop_avg_play:19.56,struggler_drop_median_play:10},
      {level:17,total_user:6222,avg_play_total_user:1.15,median_play_total_user:1,struggler_drop_count:20,struggler_drop_avg_play:2.9,struggler_drop_median_play:2},
      {level:18,total_user:6167,avg_play_total_user:1.74,median_play_total_user:1,struggler_drop_count:81,struggler_drop_avg_play:3.11,struggler_drop_median_play:2},
      {level:19,total_user:6055,avg_play_total_user:4.66,median_play_total_user:2,struggler_drop_count:177,struggler_drop_avg_play:20.01,struggler_drop_median_play:10},
      {level:20,total_user:5613,avg_play_total_user:1.12,median_play_total_user:1,struggler_drop_count:525,struggler_drop_avg_play:2.29,struggler_drop_median_play:2},
    ],
  },
};

// ─── Core threshold logic v2 ───
function computeThresholds(table1, table2, table3) {
  const map1 = {};
  table1.forEach((r) => (map1[r.level] = r));
  const map2 = {};
  table2.forEach((r) => (map2[r.level] = r));
  const map3 = {};
  table3.forEach((r) => (map3[r.level] = r));

  const allLevels = [
    ...new Set([
      ...table1.map((r) => r.level),
      ...table2.map((r) => r.level),
      ...table3.map((r) => r.level),
    ]),
  ].sort((a, b) => a - b);

  return allLevels.map((level) => {
    const iap = map2[level] || {};
    const drop = map3[level] || {};
    const iapStr = map1[level] || {};

    const iap_median = iap.iap_median_play ?? 1;
    const iap_avg = iap.iap_avg_play ?? 1;
    const iap_floor = Math.max(iap_median, Math.ceil(iap_avg));

    const drop_median = drop.struggler_drop_median_play ?? null;
    const drop_avg = drop.struggler_drop_avg_play ?? null;

    let churn_ceiling = null;
    if (drop_median !== null && drop_avg !== null) {
      const blended = drop_median * 0.6 + drop_avg * 0.4;
      churn_ceiling = clampMin(Math.floor(blended) - 1, 1);
    } else if (drop_median !== null) {
      churn_ceiling = clampMin(drop_median - 1, 1);
    }

    const iapStr_median = iapStr.iap_struggler_median_play ?? null;
    const iapStr_avg = iapStr.iap_struggler_avg_play ?? null;
    let iap_str_anchor = null;
    if (iapStr_median !== null && iapStr_avg !== null) {
      iap_str_anchor = Math.ceil(iapStr_median * 0.6 + iapStr_avg * 0.4);
    } else if (iapStr_median !== null) {
      iap_str_anchor = iapStr_median;
    }

    const has_conflict = churn_ceiling !== null && iap_floor >= churn_ceiling;

    let t1 = null, t2 = null, t3 = null, t4 = null;

    if (churn_ceiling !== null && !has_conflict) {
      const low = iap_floor + 1;
      const high = churn_ceiling;
      const range = high - low;

      if (range >= 2) {
        const step = range / 3;
        t1 = clampMin(Math.round(low), 1);
        t2 = clampMin(Math.round(low + step), 1);
        t3 = clampMin(Math.round(low + step * 2), 1);
        if (t2 <= t1) t2 = t1 + 1;
        if (t3 <= t2) t3 = t2 + 1;
        if (t3 > high) t3 = high;
        if (t2 >= t3) t2 = null;
        if (t1 >= (t2 || t3)) { t1 = low; t2 = null; t3 = high; }
      } else if (range === 1) {
        t1 = low;
        t3 = high;
        t2 = null;
      } else if (range === 0) {
        t1 = low;
        t2 = null;
        t3 = null;
      }
    } else if (churn_ceiling !== null && has_conflict) {
      t1 = clampMin(churn_ceiling, 1);
      t2 = null;
      t3 = null;
    }

    if (iap_str_anchor !== null) {
      const highest = t3 || t2 || t1;
      if (highest !== null && iap_str_anchor > highest) {
        t4 = iap_str_anchor;
      } else if (highest !== null) {
        t4 = highest + 1;
      } else {
        t4 = clampMin(iap_str_anchor, 1);
      }
    }

    const ordered = [
      { key: "t1", val: t1 }, { key: "t2", val: t2 },
      { key: "t3", val: t3 }, { key: "t4", val: t4 },
    ];
    for (let i = 1; i < ordered.length; i++) {
      if (ordered[i].val !== null && ordered[i - 1].val !== null && ordered[i].val <= ordered[i - 1].val) {
        ordered[i].val = null;
      }
    }
    const final = {};
    ordered.forEach((o) => (final[o.key] = o.val));

    return {
      level,
      total_user: drop.total_user ?? "",
      avg_play_total: drop.avg_play_total_user ?? "",
      median_play_total: drop.median_play_total_user ?? "",
      iap_avg_play: round2(iap_avg),
      iap_median_play: iap_median,
      drop_avg: drop_avg !== null ? round2(drop_avg) : "",
      drop_median: drop_median ?? "",
      iap_str_avg: iapStr_avg !== null ? round2(iapStr_avg) : "",
      iap_str_median: iapStr_median ?? "",
      iap_floor,
      churn_ceiling: churn_ceiling ?? "N/A",
      conflict_flag: has_conflict ? "CONFLICT" : "OK",
      t1: final.t1, t2: final.t2, t3: final.t3, t4: final.t4,
    };
  });
}

// ─── CSV export ───
function toCSV(rows) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];
  rows.forEach((r) => lines.push(headers.map((h) => (r[h] === null ? "" : r[h])).join(",")));
  return lines.join("\n");
}

function downloadCSV(content, filename) {
  const blob = new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Design tokens ───
const FONT = `'DM Sans', 'Segoe UI', system-ui, sans-serif`;
const MONO = `'JetBrains Mono', 'Fira Code', 'Consolas', monospace`;
const cl = {
  bg: "#0B0D11", card: "#13161E", cardAlt: "#181B25",
  border: "#252836", text: "#ECEAF4", textMuted: "#7D7B8A", textDim: "#555766",
  accent: "#7C6AF6", accentGlow: "rgba(124, 106, 246, 0.12)",
  t1: "#2ED8A3", t1bg: "rgba(46, 216, 163, 0.10)",
  t2: "#F7C948", t2bg: "rgba(247, 201, 72, 0.10)",
  t3: "#F2734D", t3bg: "rgba(242, 115, 77, 0.10)",
  t4: "#B8ACFF", t4bg: "rgba(184, 172, 255, 0.10)",
  conflict: "#FF5C5C", conflictBg: "rgba(255, 92, 92, 0.10)",
  ok: "#2ED8A3", okBg: "rgba(46, 216, 163, 0.08)",
  null_c: "#3A3D4A",
};

// ─── Sub-components ───
function Badge({ children, color, bg }) {
  return <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: 6, fontSize: 10, fontWeight: 700, fontFamily: MONO, color, background: bg, letterSpacing: 0.3 }}>{children}</span>;
}
function TriggerCell({ value, color }) {
  if (value === null || value === undefined) return <td style={{ padding: "7px 6px", textAlign: "center", fontFamily: MONO, fontSize: 12, color: cl.null_c }}>—</td>;
  return <td style={{ padding: "7px 6px", textAlign: "center", fontFamily: MONO, fontSize: 13, fontWeight: 700, color }}>{value}</td>;
}
function DataCell({ children, muted, bold }) {
  return <td style={{ padding: "7px 6px", textAlign: "center", fontFamily: MONO, fontSize: 12, fontWeight: bold ? 700 : 400, color: muted ? cl.textMuted : cl.text, whiteSpace: "nowrap" }}>{children}</td>;
}
function ColHead({ children, accent, color, title }) {
  return <th title={title} style={{ padding: "9px 6px", textAlign: "center", fontSize: 9, fontWeight: 700, color: color || (accent ? cl.accent : cl.textMuted), textTransform: "uppercase", letterSpacing: 0.5, whiteSpace: "nowrap", borderBottom: `2px solid ${cl.border}`, cursor: title ? "help" : "default" }}>{children}</th>;
}
function SummaryCard({ label, value, color }) {
  return (
    <div style={{ padding: "12px 14px", background: cl.card, borderRadius: 10, border: `1px solid ${cl.border}` }}>
      <div style={{ fontSize: 10, color: cl.textMuted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color, fontFamily: MONO }}>{value}</div>
    </div>
  );
}

// ─── Documentation Panel ───
function DocPanel({ open, onClose }) {
  if (!open) return null;
  const S = { section: { marginBottom: 20 }, h2: { fontSize: 15, fontWeight: 700, color: cl.accent, marginBottom: 8, marginTop: 0 }, h3: { fontSize: 13, fontWeight: 700, color: cl.text, marginBottom: 6, marginTop: 14 }, p: { fontSize: 12, lineHeight: 1.7, color: cl.textMuted, margin: "4px 0" }, code: { fontFamily: MONO, fontSize: 11, background: cl.cardAlt, padding: "2px 6px", borderRadius: 4, color: cl.t1 }, pre: { fontFamily: MONO, fontSize: 11, background: cl.cardAlt, padding: "12px 14px", borderRadius: 8, color: cl.text, overflow: "auto", lineHeight: 1.6, margin: "8px 0", border: `1px solid ${cl.border}` }, li: { fontSize: 12, lineHeight: 1.7, color: cl.textMuted, marginBottom: 4 }, table: { width: "100%", borderCollapse: "collapse", fontSize: 11, fontFamily: MONO, margin: "8px 0" }, th: { padding: "6px 8px", textAlign: "left", color: cl.text, fontWeight: 700, borderBottom: `1px solid ${cl.border}`, fontSize: 10 }, td: { padding: "6px 8px", color: cl.textMuted, borderBottom: `1px solid ${cl.border}22` } };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", justifyContent: "center", alignItems: "flex-start", background: "rgba(0,0,0,0.7)", padding: "40px 16px", overflow: "auto" }} onClick={onClose}>
      <div style={{ maxWidth: 780, width: "100%", background: cl.card, borderRadius: 16, border: `1px solid ${cl.border}`, padding: "28px 32px", maxHeight: "calc(100vh - 80px)", overflow: "auto" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h1 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: cl.accent }}>DDA Threshold Logic Document</h1>
          <button onClick={onClose} style={{ background: "none", border: "none", color: cl.textMuted, fontSize: 22, cursor: "pointer", padding: "4px 8px" }}>✕</button>
        </div>

        <div style={S.section}>
          <div style={S.h2}>Trigger Escalation Flow</div>
          <pre style={S.pre}>{`User retry level X:
  │
  ├─ Retry = T1 (thấp nhất) → 🔔 Giảm curve lần 1 (nhẹ)
  │
  ├─ Retry = T2             → 🔔 Giảm curve lần 2 (vừa)
  │
  ├─ Retry = T3             → 🔔 Giảm curve lần 3 (mạnh)
  │
  └─ Retry = T4 (cao nhất)  → 🔔 Giảm curve lần 4 (mạnh nhất, cứu user)`}</pre>
          <pre style={S.pre}>{`  Floor    T1(Aggressive)    T2(Balanced)    T3(Safe)    Ceiling    T4(IAP Struggler)
    │           │                │              │           │              │
────┼───────────┼────────────────┼──────────────┼───────────┼──────────────┼──▶ retry`}</pre>
          <p style={S.p}><strong style={{color:cl.text}}>Ràng buộc:</strong> T1 {"<"} T2 {"<"} T3 {"<"} T4 luôn luôn. Mỗi mốc cách nhau ít nhất 1 retry. Không đủ chỗ → null (—).</p>
        </div>

        <div style={S.section}>
          <div style={S.h2}>Giải thích cột Output</div>
          <table style={S.table}>
            <thead><tr><th style={S.th}>Cột</th><th style={S.th}>Tên đầy đủ</th><th style={S.th}>Giải thích</th></tr></thead>
            <tbody>
              <tr><td style={S.td}>Lv</td><td style={S.td}>Level</td><td style={S.td}>Số level trong game</td></tr>
              <tr><td style={S.td}>Users</td><td style={S.td}>Total User</td><td style={S.td}>Tổng số user đã chơi level này</td></tr>
              <tr><td style={S.td}>Avg Play</td><td style={S.td}>Avg Play Total User</td><td style={S.td}>Số lần chơi trung bình của toàn bộ user tại level</td></tr>
              <tr><td style={S.td}>IAP Avg</td><td style={S.td}>IAP Avg Play</td><td style={S.td}>Số lần retry trung bình của user IAP trước khi mua</td></tr>
              <tr><td style={S.td}>IAP Med</td><td style={S.td}>IAP Median Play</td><td style={S.td}>Median retry của user IAP — 50% mua trước mốc này</td></tr>
              <tr><td style={S.td}>Drop Avg</td><td style={S.td}>Struggler Drop Avg Play</td><td style={S.td}>Số retry trung bình của user churn trước khi bỏ game</td></tr>
              <tr><td style={S.td}>Drop Med</td><td style={S.td}>Struggler Drop Median Play</td><td style={S.td}>Median retry của user churn — 50% bỏ trước mốc này</td></tr>
              <tr><td style={S.td}>Str Avg</td><td style={S.td}>IAP Struggler Avg Play</td><td style={S.td}>Retry TB của IAP struggler — user IAP struggle nhiều</td></tr>
              <tr><td style={S.td}>Str Med</td><td style={S.td}>IAP Struggler Median Play</td><td style={S.td}>Median retry của IAP struggler</td></tr>
              <tr><td style={{...S.td, color:cl.accent, fontWeight:700}}>Floor</td><td style={S.td}>IAP Floor</td><td style={S.td}>MAX(IAP Med, ⌈IAP Avg⌉) — sàn bảo vệ doanh thu, DDA không trigger trước mốc này</td></tr>
              <tr><td style={{...S.td, color:cl.accent, fontWeight:700}}>Ceiling</td><td style={S.td}>Churn Ceiling</td><td style={S.td}>⌊drop_med×0.6 + drop_avg×0.4⌋ − 1 — trần chống churn, DDA phải trigger trước mốc này</td></tr>
              <tr><td style={S.td}>Flag</td><td style={S.td}>Conflict Flag</td><td style={S.td}>OK = có khoảng trigger. CONFLICT = Floor ≥ Ceiling, cần review manual</td></tr>
              <tr><td style={{...S.td, color:cl.t1, fontWeight:700}}>T1</td><td style={S.td}>Trigger 1 — Aggressive</td><td style={S.td}>Giảm curve lần 1 (nhẹ). Ngay sau vùng IAP floor. floor+1</td></tr>
              <tr><td style={{...S.td, color:cl.t2, fontWeight:700}}>T2</td><td style={S.td}>Trigger 2 — Balanced</td><td style={S.td}>Giảm curve lần 2 (vừa). Chia đều giữa T1 và T3</td></tr>
              <tr><td style={{...S.td, color:cl.t3, fontWeight:700}}>T3</td><td style={S.td}>Trigger 3 — Safe</td><td style={S.td}>Giảm curve lần 3 (mạnh). Sát churn ceiling</td></tr>
              <tr><td style={{...S.td, color:cl.t4, fontWeight:700}}>T4</td><td style={S.td}>Trigger 4 — IAP Struggler</td><td style={S.td}>Giảm curve lần 4 (mạnh nhất). ⌈iap_str_med×0.6 + iap_str_avg×0.4⌉. Cứu user cuối cùng</td></tr>
            </tbody>
          </table>
        </div>

        <div style={S.section}>
          <div style={S.h2}>BƯỚC 1 — IAP Floor (sàn bảo vệ doanh thu)</div>
          <p style={S.p}><strong style={{color:cl.text}}>Mục đích:</strong> Mọi trigger DDA đều phải {">"} mốc này. Đây là vùng user IAP thường retry trước khi quyết định mua.</p>
          <pre style={S.pre}>iap_floor = MAX(iap_median_play, ⌈iap_avg_play⌉)</pre>
          <ul style={{paddingLeft: 20, margin: "6px 0"}}>
            <li style={S.li}><code style={S.code}>avg {">"} median</code> → có nhóm user IAP retry nhiều → nới sàn lên bảo vệ</li>
            <li style={S.li}><code style={S.code}>median {">"} avg</code> → phần đông IAP retry đến median mới mua → lấy median</li>
          </ul>
          <p style={S.p}><strong style={{color:cl.text}}>Ví dụ:</strong> Level 8: iap_avg=3.03, iap_med=1 → Floor = MAX(1, ⌈3.03⌉) = MAX(1, 4) = <strong style={{color:cl.t1}}>4</strong></p>
        </div>

        <div style={S.section}>
          <div style={S.h2}>BƯỚC 2 — Churn Ceiling (trần chống churn)</div>
          <p style={S.p}><strong style={{color:cl.text}}>Mục đích:</strong> T1/T2/T3 phải ≤ mốc này. Ngưỡng user struggler chịu đựng tối đa trước khi bỏ game.</p>
          <pre style={S.pre}>churn_ceiling = ⌊drop_median × 0.6 + drop_avg × 0.4⌋ − 1</pre>
          <ul style={{paddingLeft: 20, margin: "6px 0"}}>
            <li style={S.li}><strong>Blend 60/40:</strong> Median = anchor, avg phản ánh đuôi dài</li>
            <li style={S.li}><strong>Trừ 1:</strong> Trigger DDA trước khi user chạm ngưỡng churn</li>
          </ul>
        </div>

        <div style={S.section}>
          <div style={S.h2}>BƯỚC 3 — Conflict Detection</div>
          <pre style={S.pre}>Nếu iap_floor ≥ churn_ceiling → CONFLICT</pre>
          <p style={S.p}>Không có khoảng trống để đặt trigger. Level cần <strong style={{color:cl.conflict}}>review manual</strong>.</p>
        </div>

        <div style={S.section}>
          <div style={S.h2}>BƯỚC 4 — Tính T1, T2, T3 trong [Floor+1 ... Ceiling]</div>
          <div style={S.h3}>range ≥ 2: Đủ chỗ cho 3 trigger</div>
          <pre style={S.pre}>{`step = range / 3
T1 = round(low)              ← sớm nhất
T2 = round(low + step)       ← giữa
T3 = round(low + step × 2)  ← sát ceiling`}</pre>
          <div style={S.h3}>range = 1: Chỉ 2 trigger</div>
          <pre style={S.pre}>T1 = low, T3 = high, T2 = null</pre>
          <div style={S.h3}>range = 0: Chỉ 1 trigger</div>
          <pre style={S.pre}>T1 = low, T2 = null, T3 = null</pre>
        </div>

        <div style={S.section}>
          <div style={S.h2}>BƯỚC 5 — T4: IAP Struggler (trigger lần 4)</div>
          <pre style={S.pre}>T4 = ⌈iap_struggler_median × 0.6 + iap_struggler_avg × 0.4⌉</pre>
          <p style={S.p}>Trigger <strong style={{color:cl.text}}>bổ sung</strong> sau T1/T2/T3. T4 phải {">"} mốc cao nhất. Dựa trên nhóm IAP struggler — user struggle đủ nhiều đến mức phải trả tiền.</p>
        </div>

        <div style={S.section}>
          <div style={S.h2}>BƯỚC 6 — Final Validation</div>
          <p style={S.p}>Quét T1→T2→T3→T4. Nếu mốc sau ≤ mốc trước → set null. Đảm bảo strictly increasing.</p>
        </div>

        <div style={S.section}>
          <div style={S.h2}>Tổng quan Scenario</div>
          <table style={S.table}>
            <thead><tr><th style={S.th}>Trigger</th><th style={S.th}>Vai trò</th><th style={S.th}>Vị trí</th><th style={S.th}>Khi nào</th></tr></thead>
            <tbody>
              <tr><td style={{...S.td, color:cl.t1}}>T1 Aggressive</td><td style={S.td}>Giảm lần 1 (nhẹ)</td><td style={S.td}>Ngay sau IAP floor</td><td style={S.td}>User bắt đầu struggle quá vùng IAP</td></tr>
              <tr><td style={{...S.td, color:cl.t2}}>T2 Balanced</td><td style={S.td}>Giảm lần 2 (vừa)</td><td style={S.td}>Giữa vùng</td><td style={S.td}>User tiếp tục struggle sau lần 1</td></tr>
              <tr><td style={{...S.td, color:cl.t3}}>T3 Safe</td><td style={S.td}>Giảm lần 3 (mạnh)</td><td style={S.td}>Sát churn ceiling</td><td style={S.td}>Gần ngưỡng churn, can thiệp mạnh</td></tr>
              <tr><td style={{...S.td, color:cl.t4}}>T4 IAP Struggler</td><td style={S.td}>Giảm lần 4 (mạnh nhất)</td><td style={S.td}>Trên ceiling</td><td style={S.td}>User vẫn không qua, cứu cuối cùng</td></tr>
              <tr><td style={{...S.td, color:cl.conflict}}>CONFLICT</td><td style={S.td}>Manual review</td><td style={S.td}>—</td><td style={S.td}>Floor ≥ Ceiling</td></tr>
              <tr><td style={{...S.td, color:cl.null_c}}>— (null)</td><td style={S.td}>Không đủ chỗ</td><td style={S.td}>—</td><td style={S.td}>Vùng trigger quá hẹp</td></tr>
            </tbody>
          </table>
          <p style={{...S.p, marginTop: 12, fontStyle: "italic"}}>% giảm curve tại mỗi mốc do team GD config riêng. Tool chỉ output mốc retry.</p>
        </div>
      </div>
    </div>
  );
}

// ─── FileUploader (for custom CSV) ───
function FileUploader({ label, desc, onParsed, parsed }) {
  const ref = useRef();
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState(null);
  const handleFile = (file) => {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => onParsed(parseCSV(e.target.result));
    reader.readAsText(file);
  };
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
      onClick={() => ref.current?.click()}
      style={{
        border: `1.5px dashed ${dragOver ? cl.accent : parsed ? cl.t1 : cl.border}`,
        borderRadius: 12, padding: "20px 16px", cursor: "pointer",
        background: dragOver ? cl.accentGlow : parsed ? cl.t1bg : "transparent",
        transition: "all 0.2s ease", textAlign: "center",
      }}>
      <input ref={ref} type="file" accept=".csv" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
      <div style={{ fontSize: 13, fontWeight: 600, color: parsed ? cl.t1 : cl.text, marginBottom: 4, fontFamily: FONT }}>
        {parsed ? `✓ ${label}` : label}
      </div>
      <div style={{ fontSize: 11, color: cl.textMuted, fontFamily: MONO, lineHeight: 1.5 }}>
        {parsed ? `${fileName} — ${parsed.length} rows` : desc}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════
export default function DDAThresholdCalculator() {
  const [mode, setMode] = useState("preset"); // "preset" or "custom"
  const [selectedTier, setSelectedTier] = useState("Tier 1");
  const [results, setResults] = useState(null);
  const [showDoc, setShowDoc] = useState(false);

  // Custom upload state
  const [customT1, setCustomT1] = useState(null);
  const [customT2, setCustomT2] = useState(null);
  const [customT3, setCustomT3] = useState(null);

  // Auto-compute when tier changes in preset mode
  useEffect(() => {
    if (mode === "preset") {
      const tier = TIER_DATA[selectedTier];
      if (tier) {
        setResults(computeThresholds(tier.iapStrugglers, tier.iapUsers, tier.strugglerDrop));
      }
    }
  }, [selectedTier, mode]);

  const handleCustomCompute = useCallback(() => {
    if (customT1 && customT2 && customT3) {
      setResults(computeThresholds(customT1, customT2, customT3));
    }
  }, [customT1, customT2, customT3]);

  const handleExport = () => {
    if (!results) return;
    const exportRows = results.map((r) => ({
      level: r.level, total_user: r.total_user, iap_floor: r.iap_floor,
      churn_ceiling: r.churn_ceiling, conflict_flag: r.conflict_flag,
      trigger_1_aggressive: r.t1 ?? "", trigger_2_balanced: r.t2 ?? "",
      trigger_3_safe: r.t3 ?? "", trigger_4_iap_struggler: r.t4 ?? "",
    }));
    const label = mode === "preset" ? selectedTier.replace(/\s+/g, "_") : "custom";
    downloadCSV(toCSV(exportRows), `dda_static_threshold_${label}.csv`);
  };

  const conflictCount = results ? results.filter((r) => r.conflict_flag === "CONFLICT").length : 0;
  const triggerCoverage = results ? results.map((r) => [r.t1, r.t2, r.t3, r.t4].filter((v) => v !== null).length) : [];
  const avgTriggers = triggerCoverage.length ? (triggerCoverage.reduce((a, b) => a + b, 0) / triggerCoverage.length).toFixed(1) : 0;

  const tierNames = Object.keys(TIER_DATA);

  return (
    <div style={{ fontFamily: FONT, color: cl.text, background: cl.bg, minHeight: "100vh", padding: "28px 16px" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
      <DocPanel open={showDoc} onClose={() => setShowDoc(false)} />

      <div style={{ maxWidth: 1100, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ fontSize: 30, lineHeight: 1 }}>🎮</div>
            <div>
              <h1 style={{ fontSize: 21, fontWeight: 700, margin: 0, letterSpacing: -0.5, background: `linear-gradient(135deg, ${cl.accent}, ${cl.t4})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                DDA Static Threshold Calculator
              </h1>
              <div style={{ fontSize: 11, color: cl.textMuted, marginTop: 2 }}>Phase 1 — Hot Pot Go · 4 Escalating Trigger Points</div>
            </div>
          </div>
          <button onClick={() => setShowDoc(true)} style={{ padding: "7px 16px", borderRadius: 8, border: `1px solid ${cl.border}`, background: cl.card, color: cl.textMuted, fontFamily: FONT, fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}>
            📖 Logic Document
          </button>
        </div>

        {/* Flow diagram */}
        <div style={{ margin: "16px 0 20px", padding: "14px 16px", background: cl.card, borderRadius: 10, border: `1px solid ${cl.border}` }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: cl.textMuted, marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.8 }}>
            Trigger Escalation Flow — User retry tăng dần →
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 0, flexWrap: "wrap" }}>
            {[
              { label: "IAP Floor", sub: "Vùng bảo vệ IAP", color: cl.textMuted, bg: "transparent", bd: cl.border },
              null,
              { label: "T1 Aggressive", sub: "Giảm curve lần 1", color: cl.t1, bg: cl.t1bg, bd: cl.t1 + "44" },
              null,
              { label: "T2 Balanced", sub: "Giảm curve lần 2", color: cl.t2, bg: cl.t2bg, bd: cl.t2 + "44" },
              null,
              { label: "T3 Safe", sub: "Giảm curve lần 3", color: cl.t3, bg: cl.t3bg, bd: cl.t3 + "44" },
              null,
              { label: "Churn Ceiling", sub: "Ngưỡng churn", color: cl.conflict, bg: cl.conflictBg, bd: cl.conflict + "44" },
              null,
              { label: "T4 IAP Struggler", sub: "Giảm curve lần 4", color: cl.t4, bg: cl.t4bg, bd: cl.t4 + "44" },
            ].map((item, i) =>
              item === null
                ? <div key={i} style={{ color: cl.null_c, fontSize: 16, padding: "0 4px", fontFamily: MONO }}>→</div>
                : <div key={i} style={{ padding: "6px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, color: item.color, background: item.bg, border: `1px solid ${item.bd}`, fontFamily: FONT, textAlign: "center", lineHeight: 1.4 }}>
                    {item.label}
                    <div style={{ fontSize: 9, fontWeight: 400, opacity: 0.8, marginTop: 2 }}>{item.sub}</div>
                  </div>
            )}
          </div>
        </div>

        {/* Mode selector */}
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {["preset", "custom"].map((m) => (
            <button key={m} onClick={() => { setMode(m); setResults(null); }}
              style={{ padding: "7px 20px", borderRadius: 8, border: `1.5px solid ${mode === m ? cl.accent : cl.border}`, background: mode === m ? cl.accentGlow : "transparent", color: mode === m ? cl.accent : cl.textMuted, fontFamily: FONT, fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}>
              {m === "preset" ? "📊 Pre-loaded Tiers" : "📁 Upload Custom CSV"}
            </button>
          ))}
        </div>

        {/* Preset tier selector */}
        {mode === "preset" && (
          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            {tierNames.map((tier) => {
              const active = selectedTier === tier;
              const tierNum = tier.split(" ")[1];
              const tierColors = { "1": cl.t1, "2": cl.t2, "3": cl.t3, "4": cl.t4 };
              const tc = tierColors[tierNum] || cl.accent;
              return (
                <button key={tier} onClick={() => setSelectedTier(tier)}
                  style={{ padding: "10px 22px", borderRadius: 10, border: `1.5px solid ${active ? tc : cl.border}`, background: active ? `${tc}18` : cl.card, color: active ? tc : cl.textMuted, fontFamily: FONT, fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", boxShadow: active ? `0 2px 12px ${tc}22` : "none" }}>
                  {tier}
                </button>
              );
            })}
            {results && (
              <button onClick={handleExport}
                style={{ padding: "10px 22px", borderRadius: 10, border: `1.5px solid ${cl.t1}`, fontFamily: FONT, fontSize: 13, fontWeight: 700, cursor: "pointer", background: "transparent", color: cl.t1, marginLeft: "auto" }}>
                📥 Export CSV
              </button>
            )}
          </div>
        )}

        {/* Custom upload */}
        {mode === "custom" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10, marginBottom: 16 }}>
              <FileUploader label="Bảng 1 — IAP Struggler" desc="level, iap_struggler_count, iap_struggler_avg_play, iap_struggler_median_play" onParsed={setCustomT1} parsed={customT1} />
              <FileUploader label="Bảng 2 — IAP Users" desc="level, total_iap_users, iap_avg_play, iap_median_play" onParsed={setCustomT2} parsed={customT2} />
              <FileUploader label="Bảng 3 — Struggler Drop" desc="level, total_user, ..., struggler_drop_avg_play, struggler_drop_median_play" onParsed={setCustomT3} parsed={customT3} />
            </div>
            <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
              <button onClick={handleCustomCompute} disabled={!(customT1 && customT2 && customT3)}
                style={{ padding: "9px 24px", borderRadius: 10, border: "none", fontFamily: FONT, fontSize: 13, fontWeight: 700, cursor: (customT1 && customT2 && customT3) ? "pointer" : "not-allowed", background: (customT1 && customT2 && customT3) ? `linear-gradient(135deg, ${cl.accent}, #9B8FFF)` : cl.border, color: (customT1 && customT2 && customT3) ? "#FFF" : cl.textMuted }}>
                ⚡ Compute Thresholds
              </button>
              {results && (
                <button onClick={handleExport}
                  style={{ padding: "9px 24px", borderRadius: 10, border: `1.5px solid ${cl.t1}`, fontFamily: FONT, fontSize: 13, fontWeight: 700, cursor: "pointer", background: "transparent", color: cl.t1 }}>
                  📥 Export CSV
                </button>
              )}
            </div>
          </>
        )}

        {results && (
          <>
            {/* Summary */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 16 }}>
              <SummaryCard label="Tier" value={mode === "preset" ? selectedTier : "Custom"} color={cl.accent} />
              <SummaryCard label="Levels" value={results.length} color={cl.t2} />
              <SummaryCard label="Conflicts" value={conflictCount} color={conflictCount > 0 ? cl.conflict : cl.ok} />
              <SummaryCard label="Avg Triggers/Level" value={avgTriggers} color={cl.t4} />
            </div>

            {/* Logic summary */}
            <div style={{ padding: "12px 14px", background: cl.accentGlow, borderRadius: 10, border: `1px solid ${cl.accent}33`, marginBottom: 16, fontSize: 11, lineHeight: 1.8, color: cl.textMuted }}>
              <strong style={{ color: cl.accent }}>Logic:</strong>{" "}
              <strong>Floor</strong> = MAX(iap_med, ⌈iap_avg⌉) · <strong>Ceiling</strong> = ⌊drop_med×0.6 + drop_avg×0.4⌋ − 1 ·{" "}
              <span style={{color: cl.t1}}><strong>T1</strong> = floor+1</span> ·{" "}
              <span style={{color: cl.t2}}><strong>T2</strong> = evenly spaced</span> ·{" "}
              <span style={{color: cl.t3}}><strong>T3</strong> = near ceiling</span> ·{" "}
              <span style={{color: cl.t4}}><strong>T4</strong> = ⌈str_med×0.6 + str_avg×0.4⌉</span> ·{" "}
              <span style={{color: cl.conflict}}><strong>CONFLICT</strong> = floor ≥ ceiling</span> ·{" "}
              <strong>—</strong> = null &nbsp;
              <span style={{color: cl.accent, cursor: "pointer", textDecoration: "underline"}} onClick={() => setShowDoc(true)}>Xem chi tiết →</span>
            </div>

            {/* Table */}
            <div style={{ overflowX: "auto", borderRadius: 12, border: `1px solid ${cl.border}` }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: MONO, fontSize: 12 }}>
                <thead>
                  <tr style={{ background: cl.card }}>
                    <ColHead title="Level trong game">Lv</ColHead>
                    <ColHead title="Tổng user đã chơi level này">Users</ColHead>
                    <ColHead title="Số lần chơi trung bình toàn bộ user">Avg Play</ColHead>
                    <ColHead title="Retry trung bình user IAP trước khi mua">IAP Avg</ColHead>
                    <ColHead title="Median retry user IAP">IAP Med</ColHead>
                    <ColHead title="Retry trung bình user churn trước khi bỏ">Drop Avg</ColHead>
                    <ColHead title="Median retry user churn">Drop Med</ColHead>
                    <ColHead title="Retry TB user IAP struggle nhiều">Str Avg</ColHead>
                    <ColHead title="Median retry IAP struggler">Str Med</ColHead>
                    <ColHead accent title="MAX(IAP Med, ⌈IAP Avg⌉) — sàn bảo vệ doanh thu">Floor</ColHead>
                    <ColHead accent title="⌊drop_med×0.6 + drop_avg×0.4⌋ − 1 — trần chống churn">Ceiling</ColHead>
                    <ColHead title="OK hoặc CONFLICT (floor ≥ ceiling)">Flag</ColHead>
                    <ColHead color={cl.t1} title="Trigger 1 — Giảm curve lần 1 (nhẹ)">T1</ColHead>
                    <ColHead color={cl.t2} title="Trigger 2 — Giảm curve lần 2 (vừa)">T2</ColHead>
                    <ColHead color={cl.t3} title="Trigger 3 — Giảm curve lần 3 (mạnh)">T3</ColHead>
                    <ColHead color={cl.t4} title="Trigger 4 — Giảm curve lần 4 (mạnh nhất)">T4</ColHead>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr key={r.level} style={{ background: r.conflict_flag === "CONFLICT" ? cl.conflictBg : i % 2 === 0 ? "transparent" : cl.cardAlt, borderBottom: `1px solid ${cl.border}33` }}>
                      <DataCell bold>{r.level}</DataCell>
                      <DataCell muted>{r.total_user}</DataCell>
                      <DataCell muted>{r.avg_play_total}</DataCell>
                      <DataCell muted>{r.iap_avg_play}</DataCell>
                      <DataCell muted>{r.iap_median_play}</DataCell>
                      <DataCell muted>{r.drop_avg}</DataCell>
                      <DataCell muted>{r.drop_median}</DataCell>
                      <DataCell muted>{r.iap_str_avg}</DataCell>
                      <DataCell muted>{r.iap_str_median}</DataCell>
                      <DataCell bold>{r.iap_floor}</DataCell>
                      <DataCell bold>{r.churn_ceiling}</DataCell>
                      <DataCell><Badge color={r.conflict_flag === "CONFLICT" ? cl.conflict : cl.ok} bg={r.conflict_flag === "CONFLICT" ? cl.conflictBg : cl.okBg}>{r.conflict_flag}</Badge></DataCell>
                      <TriggerCell value={r.t1} color={cl.t1} />
                      <TriggerCell value={r.t2} color={cl.t2} />
                      <TriggerCell value={r.t3} color={cl.t3} />
                      <TriggerCell value={r.t4} color={cl.t4} />
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Trigger Map */}
            <div style={{ marginTop: 20, padding: "14px 16px", background: cl.card, borderRadius: 10, border: `1px solid ${cl.border}` }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: cl.textMuted, marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.8 }}>
                Trigger Map — Retry Scale per Level
              </div>
              {results.map((r) => {
                const maxVal = Math.max(r.t4 || 0, r.t3 || 0, r.t2 || 0, r.t1 || 0, typeof r.churn_ceiling === 'number' ? r.churn_ceiling : 0, r.iap_floor || 0, 5) + 2;
                const triggers = [
                  { val: r.iap_floor, color: cl.textMuted, label: "F" },
                  { val: r.t1, color: cl.t1, label: "T1" },
                  { val: r.t2, color: cl.t2, label: "T2" },
                  { val: r.t3, color: cl.t3, label: "T3" },
                  { val: typeof r.churn_ceiling === 'number' ? r.churn_ceiling : null, color: cl.conflict, label: "C" },
                  { val: r.t4, color: cl.t4, label: "T4" },
                ].filter((t) => t.val !== null && t.val !== undefined);
                return (
                  <div key={r.level} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 32, fontSize: 11, fontWeight: 700, color: cl.text, textAlign: "right", fontFamily: MONO, flexShrink: 0 }}>L{r.level}</div>
                    <div style={{ flex: 1, height: 20, background: cl.cardAlt, borderRadius: 4, position: "relative" }}>
                      <div style={{ position: "absolute", left: 0, top: 0, height: "100%", borderRadius: "4px 0 0 4px", width: `${(r.iap_floor / maxVal) * 100}%`, background: `${cl.textMuted}12`, borderRight: `1.5px dashed ${cl.textMuted}33` }} />
                      {triggers.map((t, idx) => (
                        <div key={idx} style={{ position: "absolute", left: `${(t.val / maxVal) * 100}%`, top: -2, transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center" }}>
                          <div style={{ width: t.label === "C" ? 1.5 : 8, height: 24, borderRadius: t.label === "C" ? 0 : 3, background: t.label === "C" ? t.color + "55" : t.color, boxShadow: t.label === "C" ? "none" : `0 0 6px ${t.color}44` }} />
                          <div style={{ fontSize: 8, color: t.color, fontFamily: MONO, fontWeight: 700, marginTop: 1 }}>{t.label}</div>
                        </div>
                      ))}
                    </div>
                    {r.conflict_flag === "CONFLICT" && <div style={{ fontSize: 9, color: cl.conflict, fontWeight: 700, fontFamily: MONO, flexShrink: 0 }}>⚠</div>}
                  </div>
                );
              })}
              <div style={{ display: "flex", gap: 14, marginTop: 14, flexWrap: "wrap" }}>
                {[
                  { label: "F = IAP Floor", color: cl.textMuted },
                  { label: "T1 = Giảm lần 1", color: cl.t1 },
                  { label: "T2 = Giảm lần 2", color: cl.t2 },
                  { label: "T3 = Giảm lần 3", color: cl.t3 },
                  { label: "C = Churn Ceiling", color: cl.conflict },
                  { label: "T4 = Giảm lần 4", color: cl.t4 },
                  { label: "— = Null", color: cl.null_c },
                ].map((l) => (
                  <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10, color: l.color, fontFamily: MONO }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: l.color }} />{l.label}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Footer */}
        <div style={{ marginTop: 28, textAlign: "center", fontSize: 11, color: cl.textDim, fontFamily: MONO }}>
          DDA Static Threshold Calculator · Phase 1 · Hot Pot Go / Screwdom 3D · iKame
        </div>
      </div>
    </div>
  );
}
