"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Sm2Service = void 0;
const common_1 = require("@nestjs/common");
let Sm2Service = class Sm2Service {
    calculate(quality, repetitions, easeFactor, interval) {
        if (quality < 3) {
            repetitions = 0;
            interval = 1;
        }
        else {
            easeFactor =
                easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
            if (easeFactor < 1.3) {
                easeFactor = 1.3;
            }
            if (repetitions === 0) {
                interval = 1;
            }
            else if (repetitions === 1) {
                interval = 6;
            }
            else {
                interval = Math.round(interval * easeFactor);
            }
            repetitions++;
        }
        return { repetitions, easeFactor, interval };
    }
};
exports.Sm2Service = Sm2Service;
exports.Sm2Service = Sm2Service = __decorate([
    (0, common_1.Injectable)()
], Sm2Service);
//# sourceMappingURL=sm2.service.js.map