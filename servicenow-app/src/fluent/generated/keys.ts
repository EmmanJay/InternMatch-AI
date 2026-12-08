import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: '7fe9143a8528437f897e6a9e5c6c1421'
                    }
                    im_acl_alog_create_admin: {
                        table: 'sys_security_acl'
                        id: '816e130bab104018af843a4572738806'
                    }
                    im_acl_alog_read_admin: {
                        table: 'sys_security_acl'
                        id: '38658a1ef3664fddb0b55161665bde47'
                    }
                    im_acl_alog_read_adviser: {
                        table: 'sys_security_acl'
                        id: '707f4528ac9f4694b20f95a3984f1dae'
                    }
                    im_acl_app_create_admin: {
                        table: 'sys_security_acl'
                        id: 'aa14bf0dd1594ca4836683f1dfb9dc99'
                        deleted: true
                    }
                    im_acl_app_create_student: {
                        table: 'sys_security_acl'
                        id: 'a3d1331f580e4e27b2b509db4cdfdc19'
                    }
                    im_acl_app_read_admin: {
                        table: 'sys_security_acl'
                        id: '5541e9edb3e94949baa0e072677bec15'
                    }
                    im_acl_app_read_adviser: {
                        table: 'sys_security_acl'
                        id: 'f8d9c286e93d414eb28b27d5e63cc1a0'
                    }
                    im_acl_app_read_student: {
                        table: 'sys_security_acl'
                        id: '6b706de36ac644f5b515bc9db1c6478b'
                    }
                    im_acl_app_w_acad_period: {
                        table: 'sys_security_acl'
                        id: '28da8bd78cd8408d82ee96f158415c01'
                    }
                    im_acl_app_w_active_key: {
                        table: 'sys_security_acl'
                        id: 'c9f8e42ed45f4f6e8c84e0338351fd74'
                    }
                    im_acl_app_w_adv_notes_adm: {
                        table: 'sys_security_acl'
                        id: '9c08c2920e1f470da08bcf6b90ea1acd'
                    }
                    im_acl_app_w_adv_notes_adv: {
                        table: 'sys_security_acl'
                        id: 'a660e4cebb384c6894a081e8a16ad84f'
                    }
                    im_acl_app_w_adviser: {
                        table: 'sys_security_acl'
                        id: '788f940276d0498c9ea3b2fdd8c04e29'
                    }
                    im_acl_app_w_assign_ex: {
                        table: 'sys_security_acl'
                        id: 'cf2ec4da1f1e42f7b80393ec95beda1e'
                    }
                    im_acl_app_w_assign_mode: {
                        table: 'sys_security_acl'
                        id: '3bce6be022064fb1a8fba8805114171a'
                    }
                    im_acl_app_w_assigned_at: {
                        table: 'sys_security_acl'
                        id: 'ed346b43357040b1aa6895cbbbae393c'
                    }
                    im_acl_app_w_confirmed_at: {
                        table: 'sys_security_acl'
                        id: '4003b4cac76b4de791aa55818e8ffb27'
                    }
                    im_acl_app_w_confirmed_by: {
                        table: 'sys_security_acl'
                        id: '030ae6d4930c4ad3a959c0c7668acdeb'
                    }
                    im_acl_app_w_decision_at: {
                        table: 'sys_security_acl'
                        id: 'e1ba6d4b2ffc4da5b52c7872fee85073'
                    }
                    im_acl_app_w_host_acc_adm: {
                        table: 'sys_security_acl'
                        id: '21c0d60a17af4696947d5f3ca7439ab5'
                    }
                    im_acl_app_w_host_acc_adv: {
                        table: 'sys_security_acl'
                        id: 'a19de04f2e594dfd915922bbbfd89971'
                    }
                    im_acl_app_w_host_ref_adm: {
                        table: 'sys_security_acl'
                        id: 'd699ddbe03eb4bbbad9b47a31edb448b'
                    }
                    im_acl_app_w_host_ref_adv: {
                        table: 'sys_security_acl'
                        id: 'c3d0489bf33c4f22a48a08529acd078f'
                    }
                    im_acl_app_w_inst_ver_adm: {
                        table: 'sys_security_acl'
                        id: '28fc439737e14b2aaf82068361d41ef1'
                    }
                    im_acl_app_w_inst_ver_adv: {
                        table: 'sys_security_acl'
                        id: 'c2448cb64ad345318dc209fd2895a30b'
                    }
                    im_acl_app_w_last_reminder: {
                        table: 'sys_security_acl'
                        id: 'c495554852b541838016e6f7604fee8a'
                    }
                    im_acl_app_w_number: {
                        table: 'sys_security_acl'
                        id: '410b2d12ef57480db0d7f4adf6a77ba7'
                    }
                    im_acl_app_w_outcome_adm: {
                        table: 'sys_security_acl'
                        id: '7506318051ef4cc09fc65701d571429f'
                    }
                    im_acl_app_w_outcome_adv: {
                        table: 'sys_security_acl'
                        id: 'a810cca5c78647b08040a128e169f692'
                    }
                    im_acl_app_w_outcome_at: {
                        table: 'sys_security_acl'
                        id: '16e9dda6d4b1491eb0de469bfa2e03ab'
                    }
                    im_acl_app_w_placement_admin: {
                        table: 'sys_security_acl'
                        id: '4a7af5100b1142b4a75f903aafca76f1'
                    }
                    im_acl_app_w_placement_new: {
                        table: 'sys_security_acl'
                        id: '6df073c2d4874088a685caefc689a2c1'
                    }
                    im_acl_app_w_reason_adm: {
                        table: 'sys_security_acl'
                        id: 'c73528d8abc84e059f3cb4f1a61e0868'
                    }
                    im_acl_app_w_reason_adv: {
                        table: 'sys_security_acl'
                        id: '02c09c12e346455eb7010056f9cce38b'
                    }
                    im_acl_app_w_reminder_cnt: {
                        table: 'sys_security_acl'
                        id: '2965671cb70b4638a0a750cf82445809'
                    }
                    im_acl_app_w_resub_notes_stu: {
                        table: 'sys_security_acl'
                        id: '6c3bc7050ff24ffab53e311bb2db930f'
                    }
                    im_acl_app_w_resubmitted_at: {
                        table: 'sys_security_acl'
                        id: '73223e86483f402fa62082466fda4aa9'
                    }
                    im_acl_app_w_section: {
                        table: 'sys_security_acl'
                        id: 'd1e4efc3f26242bf824a1f6708a78671'
                    }
                    im_acl_app_w_student_admin: {
                        table: 'sys_security_acl'
                        id: '6c70fdb45e3f41f3b48c84220de9ba26'
                    }
                    im_acl_app_w_student_new: {
                        table: 'sys_security_acl'
                        id: '2211e013b48440f399f9d6ab55dbc921'
                    }
                    im_acl_app_w_submitted_at: {
                        table: 'sys_security_acl'
                        id: '5006d92d03e4443cbf1d49775e4ffde6'
                    }
                    im_acl_app_w_withdraw_stu: {
                        table: 'sys_security_acl'
                        id: '4bfca3cdf98e47fbb951af8891f6c245'
                    }
                    im_acl_app_write_admin: {
                        table: 'sys_security_acl'
                        id: '01bdc27346124ee4b843ddab494bca28'
                    }
                    im_acl_app_write_adviser: {
                        table: 'sys_security_acl'
                        id: '8dd61a1aaf904c9ca4ad55776e184f20'
                    }
                    im_acl_app_write_student: {
                        table: 'sys_security_acl'
                        id: '8d3b8412530949c09c50be103ed06f8f'
                    }
                    im_acl_enr_create_admin: {
                        table: 'sys_security_acl'
                        id: 'c18981959e314fcb837ae71c53b8edcc'
                    }
                    im_acl_enr_read_admin: {
                        table: 'sys_security_acl'
                        id: '70d7c6e52b7e4ba58fc120a6f3690156'
                    }
                    im_acl_enr_read_adviser: {
                        table: 'sys_security_acl'
                        id: 'b579376cbcb347ad8a6aacbfdf360a3c'
                    }
                    im_acl_enr_read_student: {
                        table: 'sys_security_acl'
                        id: '817e06bf2f1244fc94fd6dc66038c78b'
                    }
                    im_acl_enr_write_admin: {
                        table: 'sys_security_acl'
                        id: '301a1cf7b1734adcac1665ce89f45bb5'
                    }
                    im_acl_ev_create_admin: {
                        table: 'sys_security_acl'
                        id: 'c8f4cea56c9949b1998018a9d0c6185b'
                        deleted: true
                    }
                    im_acl_ev_create_student: {
                        table: 'sys_security_acl'
                        id: 'a903af05f6e54b1c93bae66a79c8651f'
                    }
                    im_acl_ev_read_admin: {
                        table: 'sys_security_acl'
                        id: 'fbfdde1c00a94593bc07cc748172870d'
                    }
                    im_acl_ev_read_adviser: {
                        table: 'sys_security_acl'
                        id: '9ba81c12f1f645c198667e408a8a94db'
                    }
                    im_acl_ev_read_student: {
                        table: 'sys_security_acl'
                        id: 'a489f7a33d574d828fad2aebfc011879'
                    }
                    im_acl_ev_w_app_admin: {
                        table: 'sys_security_acl'
                        id: 'caba9325fa8c44139635b5908d6983e4'
                    }
                    im_acl_ev_w_app_student: {
                        table: 'sys_security_acl'
                        id: '6ef96c0a6b404dda810160e9e847bcd3'
                    }
                    im_acl_ev_w_notes_adm: {
                        table: 'sys_security_acl'
                        id: '4262131e8b03428da6ee5463d434dcff'
                    }
                    im_acl_ev_w_notes_adv: {
                        table: 'sys_security_acl'
                        id: '100279ec451e496191bb002ee42fc076'
                    }
                    im_acl_ev_w_req_admin: {
                        table: 'sys_security_acl'
                        id: '659255b8c0784614ad796b11127ae506'
                    }
                    im_acl_ev_w_req_student: {
                        table: 'sys_security_acl'
                        id: 'cda27feffb3d4f6da5135d97517ec69f'
                    }
                    im_acl_ev_w_reviewer: {
                        table: 'sys_security_acl'
                        id: '2aeb567f10fc4f0fa3e042228ddefffe'
                    }
                    im_acl_ev_w_verified_adm: {
                        table: 'sys_security_acl'
                        id: '8d6d1a42955748498c7bb7ed1bddb202'
                    }
                    im_acl_ev_w_verified_adv: {
                        table: 'sys_security_acl'
                        id: 'ea474aadf2f747cabffd957b8e7ad900'
                    }
                    im_acl_ev_w_verified_at: {
                        table: 'sys_security_acl'
                        id: 'd63eb32ccd464e618cfacb8b2a55a85d'
                    }
                    im_acl_ev_write_admin: {
                        table: 'sys_security_acl'
                        id: 'f76defde4712477f93b862869f64ad8c'
                    }
                    im_acl_ev_write_adviser: {
                        table: 'sys_security_acl'
                        id: '7c4e1302808d46f2b32ab3a806bfa022'
                    }
                    im_acl_ev_write_student: {
                        table: 'sys_security_acl'
                        id: '82df72398a7d471789da53e8ec14d1c5'
                    }
                    im_acl_macc_create_admin: {
                        table: 'sys_security_acl'
                        id: '2aab301d311942e6b21aad7d9e5ccf15'
                    }
                    im_acl_macc_read_admin: {
                        table: 'sys_security_acl'
                        id: '885d02422d5642049fa50cb98abe5cbf'
                    }
                    im_acl_macc_write_admin: {
                        table: 'sys_security_acl'
                        id: '7501e485fd114b118acb99074403bc9b'
                    }
                    im_acl_period_create_admin: {
                        table: 'sys_security_acl'
                        id: '53b170bf85ca4b748717c273d5e9b6ad'
                    }
                    im_acl_period_read_admin: {
                        table: 'sys_security_acl'
                        id: 'd0bbe81d93a94ef691984556dae52e10'
                    }
                    im_acl_period_read_stu_adv: {
                        table: 'sys_security_acl'
                        id: 'c5c694e6eb0b49c19f16f5101bc5380d'
                    }
                    im_acl_period_write_admin: {
                        table: 'sys_security_acl'
                        id: 'cb297830ad6a4886ad9e2b15e63768d6'
                    }
                    im_acl_placement_create_admin: {
                        table: 'sys_security_acl'
                        id: 'a2252282c916478184143d0d93b6ca07'
                    }
                    im_acl_placement_read_staff: {
                        table: 'sys_security_acl'
                        id: 'ada136dcc692461fa61c4dac1dcbe428'
                    }
                    im_acl_placement_read_student: {
                        table: 'sys_security_acl'
                        id: '7873a7f35faa47889ad897307416f36e'
                    }
                    im_acl_placement_write_admin: {
                        table: 'sys_security_acl'
                        id: 'afd72099d99f4af3adb9baeeb3aa4e71'
                    }
                    im_acl_profile_create_admin: {
                        table: 'sys_security_acl'
                        id: '70c47949ec434c2cbec9c158a910838b'
                        deleted: true
                    }
                    im_acl_profile_create_student: {
                        table: 'sys_security_acl'
                        id: 'bf4603a0097240ed8acae57702f21190'
                    }
                    im_acl_profile_read_admin: {
                        table: 'sys_security_acl'
                        id: '2048cc1216404f4db4db923a375fd1fb'
                    }
                    im_acl_profile_read_adv_sec: {
                        table: 'sys_security_acl'
                        id: '722547b1e8ec48e6a131d526e9684bdc'
                    }
                    im_acl_profile_read_adviser: {
                        table: 'sys_security_acl'
                        id: '33b28f5abe4c45a7882bb5663f04a76f'
                    }
                    im_acl_profile_read_student: {
                        table: 'sys_security_acl'
                        id: '6bbb141addb0449094095517ec9d1a26'
                    }
                    im_acl_profile_w_consent_ts: {
                        table: 'sys_security_acl'
                        id: 'a410e1dd9dbe485cb72c645f97e808d5'
                    }
                    im_acl_profile_w_ext_error: {
                        table: 'sys_security_acl'
                        id: '8b5f5432831f4d6297a3997cb8ad84b1'
                    }
                    im_acl_profile_w_ext_json: {
                        table: 'sys_security_acl'
                        id: 'a9b4653004c24a12bf1f84b4e73987f3'
                    }
                    im_acl_profile_w_ext_status: {
                        table: 'sys_security_acl'
                        id: '1e95b7815ce94e6e8804195d4f300bcd'
                    }
                    im_acl_profile_w_last_ext: {
                        table: 'sys_security_acl'
                        id: '3d2b955edfdf416eace44cb329a21209'
                    }
                    im_acl_profile_w_status: {
                        table: 'sys_security_acl'
                        id: '967417d4dcdc4a0ba85dd71cea3373ae'
                    }
                    im_acl_profile_w_user_admin: {
                        table: 'sys_security_acl'
                        id: 'ee6c638533e343da995dff5b185a6db8'
                    }
                    im_acl_profile_w_user_student: {
                        table: 'sys_security_acl'
                        id: '2f32ab4eb82d4edf91f387ebb2ae6e8f'
                    }
                    im_acl_profile_write_admin: {
                        table: 'sys_security_acl'
                        id: 'c79ba567ad5d4795a0110c8f07c2420f'
                        deleted: true
                    }
                    im_acl_profile_write_student: {
                        table: 'sys_security_acl'
                        id: '0572f210fc7f4538ba9368de26610cf3'
                    }
                    im_acl_rec_create_admin: {
                        table: 'sys_security_acl'
                        id: 'af829ec0eafc4d6bacc08d5e6a0ab322'
                    }
                    im_acl_rec_read_admin: {
                        table: 'sys_security_acl'
                        id: '46998d7dd29a4270bc5c0d1ce01b7cf6'
                    }
                    im_acl_rec_read_adviser: {
                        table: 'sys_security_acl'
                        id: '005908016e6a4fb1b2166e7789b460f9'
                    }
                    im_acl_rec_read_student: {
                        table: 'sys_security_acl'
                        id: '162364452be44fa2be9f5284e44a3d3b'
                    }
                    im_acl_rec_w_eligible: {
                        table: 'sys_security_acl'
                        id: 'a0e9129d7d1c4f88bc7046c975a9ea45'
                    }
                    im_acl_rec_w_generated_at: {
                        table: 'sys_security_acl'
                        id: '42880412d68e4391ac0fa262f0133f10'
                    }
                    im_acl_rec_w_score: {
                        table: 'sys_security_acl'
                        id: 'f90aed3c0bac47a38380121eab243995'
                    }
                    im_acl_rec_write_admin: {
                        table: 'sys_security_acl'
                        id: '53e55949e0914271a5b3bba69316ea41'
                    }
                    im_acl_req_create_admin: {
                        table: 'sys_security_acl'
                        id: '1f18a18fd34640b5adfcb30aaa7ea049'
                    }
                    im_acl_req_delete_admin: {
                        table: 'sys_security_acl'
                        id: 'cb681261ff044ebf80e1be2ee5713785'
                    }
                    im_acl_req_read_staff: {
                        table: 'sys_security_acl'
                        id: '6596fb382097429792266d4c1dec12a9'
                    }
                    im_acl_req_read_student: {
                        table: 'sys_security_acl'
                        id: '0db97bdf78dc4056a89f022647490a8f'
                    }
                    im_acl_req_write_admin: {
                        table: 'sys_security_acl'
                        id: '6bf8f895a6cc43c7ba783f88cb0197d9'
                    }
                    im_acl_section_create_admin: {
                        table: 'sys_security_acl'
                        id: 'cba960abaa0a4b09b09a76578584c691'
                    }
                    im_acl_section_read_admin: {
                        table: 'sys_security_acl'
                        id: '328fd754cb1f435a98341407ce2fbeab'
                    }
                    im_acl_section_read_adviser: {
                        table: 'sys_security_acl'
                        id: '3e279c69a19a47cbbfb21d7ca8c84a3c'
                    }
                    im_acl_section_read_student: {
                        table: 'sys_security_acl'
                        id: '1e619585a3db4ae7a28fd9d3815d29a0'
                    }
                    im_acl_section_write_admin: {
                        table: 'sys_security_acl'
                        id: '3194199a928b4ac6b30f1146f0b7360b'
                    }
                    im_admin_col: {
                        table: 'sp_column'
                        id: '1677da8623304165ae5cf0b783180d8a'
                    }
                    im_admin_container: {
                        table: 'sp_container'
                        id: '539434b151454f82bbea949d03a9b628'
                    }
                    im_admin_inst: {
                        table: 'sp_instance'
                        id: '9680d953641c492fa3b8235e3ca698e8'
                    }
                    im_admin_row: {
                        table: 'sp_row'
                        id: '8204151f5e3448afa2a98c5094cfaced'
                    }
                    im_adviser_col: {
                        table: 'sp_column'
                        id: 'd36b0f4c904d410585a75bca2d3cf2fb'
                    }
                    im_adviser_container: {
                        table: 'sp_container'
                        id: '21f51550c8d84e4bbcb48a4ee6ab5b1a'
                    }
                    im_adviser_inst: {
                        table: 'sp_instance'
                        id: 'db5608d45aa449faa2a7702c8ab250d4'
                    }
                    im_adviser_row: {
                        table: 'sp_row'
                        id: '9671a7166d394d9facc48afc5f9d8406'
                    }
                    im_app_menu: {
                        table: 'sys_app_application'
                        id: 'f483972219504927b07b1784e3b531bc'
                    }
                    im_app_review_col: {
                        table: 'sp_column'
                        id: 'd67344171dc44222be20ad33df418e62'
                    }
                    im_app_review_container: {
                        table: 'sp_container'
                        id: '1720e8943e7c4883ac7cc72448985162'
                    }
                    im_app_review_inst: {
                        table: 'sp_instance'
                        id: '06ffe8961ba14efa9f340f84911ba3d5'
                    }
                    im_app_review_row: {
                        table: 'sp_row'
                        id: 'a7aa2cc2bfe547ee9dd9291a46acafb0'
                    }
                    im_applications_col: {
                        table: 'sp_column'
                        id: '82ff7c22255b4eaaaea798492a449faa'
                    }
                    im_applications_container: {
                        table: 'sp_container'
                        id: '2cac1b4ccdf449b2b725e241740c0e8d'
                    }
                    im_applications_inst: {
                        table: 'sp_instance'
                        id: 'f7cd97207cd641ce819e45d8f103423a'
                    }
                    im_applications_row: {
                        table: 'sp_row'
                        id: '7fcf509a486245d384ee8494adf75deb'
                    }
                    im_br_academic_period_before: {
                        table: 'sys_script'
                        id: 'ac7b146996254c1e8daf3fde6ccccfd0'
                    }
                    im_br_app_auto_assign_after: {
                        table: 'sys_script'
                        id: '2f41880903a040289d2e89f9bf64c145'
                    }
                    im_br_application_before: {
                        table: 'sys_script'
                        id: 'bc319b349b0c4b7286042a88a7e8716e'
                    }
                    im_br_assignment_log_before: {
                        table: 'sys_script'
                        id: '3c4c010e3d4a440c86ef375af870fdee'
                    }
                    im_br_enrollment_before: {
                        table: 'sys_script'
                        id: '14ddf232cf8f49d6971993a69216bb13'
                    }
                    im_br_evidence_attachment_guard: {
                        table: 'sys_script'
                        id: 'aae15368860f490d961132ea2c800d4e'
                    }
                    im_br_evidence_before: {
                        table: 'sys_script'
                        id: 'd5b8d5e1fe734533883569721a4d1715'
                    }
                    im_br_evidence_before_delete: {
                        table: 'sys_script'
                        id: '491d30027f5b418b972fe89483d4caea'
                    }
                    im_br_handle_resubmission: {
                        table: 'sys_script'
                        id: 'e6dbd41683b857103bd6c7b6feaad399'
                    }
                    im_br_managed_account_before: {
                        table: 'sys_script'
                        id: '793e8534ae664f2ea42c4f2247f8abbc'
                    }
                    im_br_placement_before: {
                        table: 'sys_script'
                        id: '4b173001d50f45708bba4a02e2d3f5bd'
                    }
                    im_br_profile_before: {
                        table: 'sys_script'
                        id: '2555e9a9a2d04744b113405500ed35f0'
                    }
                    im_br_recommendation_before: {
                        table: 'sys_script'
                        id: '4fb58805f51248dd99b8fe08542a8967'
                    }
                    im_br_requirement_before: {
                        table: 'sys_script'
                        id: '93c3a56b81fe432ea8dfdd8c14e0d69e'
                    }
                    im_br_section_before: {
                        table: 'sys_script'
                        id: 'bdaa384878494a02b1f018bb0170a79e'
                    }
                    im_evt_adviser_review_assign: {
                        table: 'sysevent_register'
                        id: '028f824683b817103bd6c7b6feaad333'
                    }
                    im_evt_review_reminder: {
                        table: 'sysevent_register'
                        id: 'a4eee01a833c57103bd6c7b6feaad3ee'
                    }
                    im_evt_student_resubmitted: {
                        table: 'sysevent_register'
                        id: '70d514d6837857103bd6c7b6feaad3ed'
                    }
                    im_home_col: {
                        table: 'sp_column'
                        id: '093e89c800614fbc8daa3dfaaca85d1f'
                    }
                    im_home_container: {
                        table: 'sp_container'
                        id: '41485233bd894e7fb1847d3b32328175'
                    }
                    im_home_inst: {
                        table: 'sp_instance'
                        id: 'd62f05fde0f2454f8f63f7c36a6dffad'
                    }
                    im_home_row: {
                        table: 'sp_row'
                        id: '5ee88dddf07b4530b77802f19516a42c'
                    }
                    im_login_col: {
                        table: 'sp_column'
                        id: 'fd01d87200354b5cab3d1527e7683911'
                    }
                    im_login_container: {
                        table: 'sp_container'
                        id: 'd6142d47d46542348e42f20bd59ff20f'
                    }
                    im_login_inst: {
                        table: 'sp_instance'
                        id: '95d77db484264f508775cd65ce25676c'
                    }
                    im_login_row: {
                        table: 'sp_row'
                        id: '881193f5de3f4302a5d751c7f82ca2b5'
                    }
                    im_mod_applications: {
                        table: 'sys_app_module'
                        id: '8a20c0720b73435790b9e110dbbe1012'
                    }
                    im_mod_evidence: {
                        table: 'sys_app_module'
                        id: '9fa1030e86844fd68a8c8baa7ea59c8f'
                    }
                    im_mod_placements: {
                        table: 'sys_app_module'
                        id: '3faf60d26ae045848d76f6e5793e977b'
                    }
                    im_mod_profiles: {
                        table: 'sys_app_module'
                        id: 'a41b8aae07014e62b1688ca681ca2cea'
                    }
                    im_mod_recommendations: {
                        table: 'sys_app_module'
                        id: '8939e886a801430fa181d3b5cb1bb049'
                    }
                    im_mod_requirements: {
                        table: 'sys_app_module'
                        id: 'c788499f553b4dbca221080c4668f64e'
                    }
                    im_notif_adviser_assigned: {
                        table: 'sysevent_email_action'
                        id: '43b19e0a83b817103bd6c7b6feaad355'
                    }
                    im_notif_app_approved: {
                        table: 'sysevent_email_action'
                        id: '9ee6c85e83f457103bd6c7b6feaad300'
                    }
                    im_notif_app_rejected: {
                        table: 'sysevent_email_action'
                        id: '5f6a4cd2833857103bd6c7b6feaad307'
                    }
                    im_notif_app_submitted: {
                        table: 'sysevent_email_action'
                        id: '52dd81c36d8e46889a7371962ac07403'
                    }
                    im_notif_app_withdrawn: {
                        table: 'sysevent_email_action'
                        id: 'e2d7e4da83f857103bd6c7b6feaad3b2'
                    }
                    im_notif_info_requested: {
                        table: 'sysevent_email_action'
                        id: 'b63bc056833857103bd6c7b6feaad3e6'
                    }
                    im_notif_outcome_recorded: {
                        table: 'sysevent_email_action'
                        id: '88496c5e83f857103bd6c7b6feaad3bd'
                    }
                    im_notif_placement_confirmed: {
                        table: 'sysevent_email_action'
                        id: 'a5b3201683f857103bd6c7b6feaad3e8'
                    }
                    im_notif_reminder_adviser: {
                        table: 'sysevent_email_action'
                        id: 'ac5f6096833c57103bd6c7b6feaad3b3'
                    }
                    im_notif_reminder_student: {
                        table: 'sysevent_email_action'
                        id: '0b00fc5a833c57103bd6c7b6feaad33e'
                    }
                    im_notif_student_resubmitted: {
                        table: 'sysevent_email_action'
                        id: 'e6369856837857103bd6c7b6feaad380'
                    }
                    im_placements_col: {
                        table: 'sp_column'
                        id: 'f620fbdc1ea347c6876ef554c19d7277'
                    }
                    im_placements_container: {
                        table: 'sp_container'
                        id: '40e7f389b85f44b39e8b5e549a130694'
                    }
                    im_placements_inst: {
                        table: 'sp_instance'
                        id: '10fb6112658a41a99e39988c17a770de'
                    }
                    im_placements_row: {
                        table: 'sp_row'
                        id: '693f5a5fe0d74d1bb98462aaf10c095a'
                    }
                    im_portal: {
                        table: 'sp_portal'
                        id: '11d402e146fa43949975104170103265'
                    }
                    im_portal_footer: {
                        table: 'sp_header_footer'
                        id: 'caa1939a5bc548a4a887c9142763a56f'
                    }
                    im_portal_header: {
                        table: 'sp_header_footer'
                        id: 'b77fdcb9b03d4442ae1f75192478a0a2'
                    }
                    im_portal_theme: {
                        table: 'sp_theme'
                        id: 'b7457f99fcc445c4b69f4651a7f8ec22'
                    }
                    im_priv_event_mgmt: {
                        table: 'sys_scope_privilege'
                        id: '9562789e833c57103bd6c7b6feaad395'
                    }
                    im_priv_sys_uhr_create: {
                        table: 'sys_scope_privilege'
                        id: '0053ca41c587465488ccb24a3ffb0728'
                    }
                    im_priv_sys_uhr_update: {
                        table: 'sys_scope_privilege'
                        id: '03004718aaac41219722a04b79d9bb7b'
                    }
                    im_priv_sys_ur_read: {
                        table: 'sys_scope_privilege'
                        id: 'db435e9e31e846a3adfac533274bf96a'
                    }
                    im_priv_sys_user_create: {
                        table: 'sys_scope_privilege'
                        id: 'e4a2310a9acf4c358f42ffa1805973ba'
                    }
                    im_priv_sys_user_update: {
                        table: 'sys_scope_privilege'
                        id: 'cadc29354d144086a9c41c87154a7631'
                    }
                    im_profile_col: {
                        table: 'sp_column'
                        id: '0ce14d0767f24e85b5e7e9ae1e35e5cd'
                    }
                    im_profile_container: {
                        table: 'sp_container'
                        id: '3b67e5ff907f44fd9eb1c7a628f2464b'
                    }
                    im_profile_inst: {
                        table: 'sp_instance'
                        id: 'a511e147f7334744830c48a876aa109a'
                    }
                    im_profile_row: {
                        table: 'sp_row'
                        id: '1840df0a78454e1ca65bca83cc142851'
                    }
                    im_sched_pending_sla_reminder: {
                        table: 'sysauto_script'
                        id: '3ba0f4da833c57103bd6c7b6feaad352'
                    }
                    im_si_academic_service: {
                        table: 'sys_script_include'
                        id: '18d0a52a28a444238224228fe1b0dbbf'
                    }
                    im_si_account_service: {
                        table: 'sys_script_include'
                        id: 'fc9ad04b054a42038282b500f265a641'
                    }
                    im_si_ai_client: {
                        table: 'sys_script_include'
                        id: 'f1a2b3c483b897103bd6c7b6feaad410'
                    }
                    im_si_assignment_service: {
                        table: 'sys_script_include'
                        id: 'd8fe75480c36468bb2fe567358c9e0df'
                    }
                    im_si_document_processor: {
                        table: 'sys_script_include'
                        id: 'a2ea6ad283b897103bd6c7b6feaad36a'
                    }
                    im_si_eligibility_service: {
                        table: 'sys_script_include'
                        id: '2a7744e09bf243df9c001597842b81df'
                    }
                    im_si_enrollment_service: {
                        table: 'sys_script_include'
                        id: '07618d5cc4e64a08ab276cbfd7276710'
                    }
                    im_si_matching_service: {
                        table: 'sys_script_include'
                        id: 'f1a2b3c583b897103bd6c7b6feaad411'
                    }
                    im_si_pending_service: {
                        table: 'sys_script_include'
                        id: '676fe5a17e4f455793b1a783610ed7bd'
                    }
                    im_si_state_guard: {
                        table: 'sys_script_include'
                        id: 'e065aafb3f0847308077c5520a3dc716'
                    }
                    im_si_utils: {
                        table: 'sys_script_include'
                        id: '2965e5b4944f472eb6616eae4cb5367c'
                    }
                    im_uia_approve_app: {
                        table: 'sys_ui_action'
                        id: '9803449683f457103bd6c7b6feaad349'
                    }
                    im_uia_assign_adviser: {
                        table: 'sys_ui_action'
                        id: '23ee420683b817103bd6c7b6feaad32c'
                    }
                    im_uia_confirm_placement: {
                        table: 'sys_ui_action'
                        id: 'f36328d283f857103bd6c7b6feaad303'
                    }
                    im_uia_mark_completed: {
                        table: 'sys_ui_action'
                        id: 'c6e5ecd683f857103bd6c7b6feaad34e'
                    }
                    im_uia_mark_not_placed: {
                        table: 'sys_ui_action'
                        id: '8c26641a83f857103bd6c7b6feaad3ff'
                    }
                    im_uia_reject_app: {
                        table: 'sys_ui_action'
                        id: 'cf1f441e833857103bd6c7b6feaad305'
                    }
                    im_uia_request_info: {
                        table: 'sys_ui_action'
                        id: '746ecc9a833857103bd6c7b6feaad376'
                    }
                    im_uia_withdraw_app: {
                        table: 'sys_ui_action'
                        id: '0b8564d683f857103bd6c7b6feaad376'
                    }
                    im_widget_admin_dashboard: {
                        table: 'sp_widget'
                        id: '3757a73d2d754ee29e0c1e958d1b58a5'
                    }
                    im_widget_adviser_app_review: {
                        table: 'sp_widget'
                        id: '391161fcc182428c862b1e99ac000a35'
                    }
                    im_widget_adviser_review: {
                        table: 'sp_widget'
                        id: '27393a74df81437aa04fc7808f015242'
                    }
                    im_widget_login: {
                        table: 'sp_widget'
                        id: '3ad7e40b6c1a40aab609a60982c38875'
                    }
                    im_widget_placements_browse: {
                        table: 'sp_widget'
                        id: '0967124344584aa49dec6679888c5256'
                    }
                    im_widget_role_home: {
                        table: 'sp_widget'
                        id: '529abec33e68415f9d864a3b8c597910'
                    }
                    im_widget_student_applications: {
                        table: 'sp_widget'
                        id: 'b03720649ed842be9a76afb85ef30490'
                    }
                    im_widget_student_profile: {
                        table: 'sp_widget'
                        id: 'd82e611a83f64cfcbb5ce2a5a6ac9c61'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '910f36fbb7e94fd09ca3529d60183352'
                    }
                    'src_server_business-rules_academic-period-before_ts': {
                        table: 'sys_module'
                        id: '0a665daffa5e47318c0ac2460df78399'
                    }
                    'src_server_business-rules_application-auto-assign-after_ts': {
                        table: 'sys_module'
                        id: '3e4e75f2c8934aeb8b8b21c592f61118'
                    }
                    'src_server_business-rules_application-before_ts': {
                        table: 'sys_module'
                        id: '1f0ab1f52f04407e9b9e71b97b3416c9'
                    }
                    'src_server_business-rules_assignment-log-before_ts': {
                        table: 'sys_module'
                        id: '2ded93fb6f734673bef8a41b72587c40'
                    }
                    'src_server_business-rules_catalog-rec-before_ts': {
                        table: 'sys_module'
                        id: '981c05985c3f4f20af0ed9088e7d71c7'
                    }
                    'src_server_business-rules_enrollment-before_ts': {
                        table: 'sys_module'
                        id: '9c90c74ae98a46d4b2233df1b915384c'
                    }
                    'src_server_business-rules_evidence-before_ts': {
                        table: 'sys_module'
                        id: '30d860a558dd48f0a0d31b58f335c8fa'
                    }
                    'src_server_business-rules_managed-account-before_ts': {
                        table: 'sys_module'
                        id: 'd28a64c907734307b80c1582ac4cf821'
                    }
                    'src_server_business-rules_profile-before_ts': {
                        table: 'sys_module'
                        id: '44f8014d62304aae94a58b7b10983144'
                    }
                    'src_server_business-rules_resubmission-before_ts': {
                        table: 'sys_module'
                        id: 'a073d3f8b33e415b84ff2de77e3066f7'
                    }
                    'src_server_business-rules_section-before_ts': {
                        table: 'sys_module'
                        id: 'c5c079d339fb491c91c54d6e0646e924'
                    }
                    src_server_lib_auth_ts: {
                        table: 'sys_module'
                        id: '687adaa1ab7347869962b8da0d0348c3'
                    }
                    'src_server_lib_auto-assign_ts': {
                        table: 'sys_module'
                        id: '38023898cf984293921e46d75c95cf85'
                    }
                    src_server_lib_constants_ts: {
                        table: 'sys_module'
                        id: '8a4b8c3dc64a43c0a33aa45ec5643fe2'
                    }
                    src_server_lib_eligibility_ts: {
                        table: 'sys_module'
                        id: 'dbaa01e17628481598f4f1df166fb794'
                    }
                    'src_server_script-includes_InternMatchAcademicService_js': {
                        table: 'sys_module'
                        id: '94f6141f89254fe7aac5d7945273f08e'
                    }
                    'src_server_script-includes_InternMatchAccountService_js': {
                        table: 'sys_module'
                        id: '5515e3ba584b4997952cb257e0f89728'
                    }
                    'src_server_script-includes_InternMatchAiClient_js': {
                        table: 'sys_module'
                        id: '0eba2d3b0a604f7da6ab59a8d3d4e0e0'
                    }
                    'src_server_script-includes_InternMatchAssignmentService_js': {
                        table: 'sys_module'
                        id: 'b635745719e84b1a9d0aba3c658c4905'
                    }
                    'src_server_script-includes_InternMatchDocumentProcessor_js': {
                        table: 'sys_module'
                        id: '887439637d074d3f98a7a623da0b3724'
                    }
                    'src_server_script-includes_InternMatchEligibilityService_js': {
                        table: 'sys_module'
                        id: '48a9ce7197134f868b8ca9a67b5c87f8'
                    }
                    'src_server_script-includes_InternMatchEnrollmentService_js': {
                        table: 'sys_module'
                        id: '5e4389a271714f7a9dc15cb437202475'
                    }
                    'src_server_script-includes_InternMatchMatchingService_js': {
                        table: 'sys_module'
                        id: '4a3038702d9d4e1681ee9b9dee1bc89b'
                    }
                    'src_server_script-includes_InternMatchPendingService_js': {
                        table: 'sys_module'
                        id: 'd581fbf3eb15458ea08d224a63acf99e'
                    }
                    'src_server_script-includes_InternMatchStateGuard_js': {
                        table: 'sys_module'
                        id: 'a76ac1c14a00474e904ff3f253439b98'
                    }
                    'src_server_script-includes_InternMatchUtils_js': {
                        table: 'sys_module'
                        id: '6381418352084b8a97f4cb8555f446c4'
                    }
                    'src_server_workflow_pending-sla-reminder_js': {
                        table: 'sys_module'
                        id: '0548ee70b6784c98ae9988fe39522e11'
                    }
                }
                composite: [
                    {
                        table: 'sys_choice'
                        id: '005e2613d2d14460ae16f0894840b449'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'assignment_mode'
                            value: 'manual'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '00b52a2f83834b1d8c261cf09d9fa63f'
                        key: {
                            sys_security_acl: 'f76defde4712477f93b862869f64ad8c'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '00d3d0122bb24e83890fc30501aa6f2c'
                        key: {
                            sys_security_acl: 'afd72099d99f4af3adb9baeeb3aa4e71'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '00d4c042eae942bc839c08657d8b6864'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'status'
                            value: 'failed'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '015b2bcdfb4f447da5008fe21bbed723'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'min_year_level'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '01a04c44fb784e43ab475532ffb7bacc'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'status'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '021d5347fac641398e4583550b16d9b7'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '02a4b139904545598c578bcad95e93fe'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'min_value'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '02e7ef9930cf48549b7f7154b27eca55'
                        key: {
                            sys_security_acl: '0db97bdf78dc4056a89f022647490a8f'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '02fe1e7d5c4d4b4ea6487c6abec9ccd0'
                        key: {
                            sys_security_acl: '788f940276d0498c9ea3b2fdd8c04e29'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_section'
                        id: '03a321e464984f1eb79daf607463b310'
                        key: {
                            name: 'x_2320703_internma_app'
                            caption: 'Placement Application'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '03a7ad74b55b4d0cba26fb0b1cedee8a'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'scoring_version'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '03b91433f5c24b98b03355ad9f1cd86a'
                        key: {
                            logical_table_name: 'x_2320703_internma_app'
                            col_name_string: 'student,sys_created_on'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '0500b50b4b7a4e4aa3192ab1b4eb2cb4'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'adviser_request_notes'
                            position: '12'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '059d568264e84954b0a5c3f4eab68be7'
                        key: {
                            sys_security_acl: '707f4528ac9f4694b20f95a3984f1dae'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '06421f18ea3b488390284eb3b2a1c8b2'
                        key: {
                            sys_security_acl: '2211e013b48440f399f9d6ab55dbc921'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '0699b09a3fa74c759dfe344a4749ffee'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'placement_outcome'
                            value: 'none'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '06ac1044a85d4781a8adcd324124754d'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'student_resubmission_notes'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '07777b37fa624587a8bb3f14d387ead3'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'availability'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '07dfb59f262c442fadd313eae40b4e69'
                        key: {
                            sys_ui_section: {
                                id: '0a9df7c53973407b814c3b8de91acb41'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Student Profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'preferred_location'
                            position: '8'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '0822ac63d919419a8c872e069b89f77c'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '0827a752bac140c788768f5fc13c5f7c'
                        key: {
                            sys_security_acl: '28da8bd78cd8408d82ee96f158415c01'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '083def9a45df4cddb0af121b1a859cdb'
                        key: {
                            sys_security_acl: '42880412d68e4391ac0fa262f0133f10'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '085e3be2612642a9b315989fe23fc307'
                        key: {
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'missing_requirements'
                            position: '10'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '087a5140fa5c41b1a94f82d8aa1d95c4'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'status'
                            value: 'transferred'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '08ec5b191f8e4eedab0195884331eae7'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'user'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '093c9015b38a41e9873dd02f92b0e04e'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'generation_batch_id'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '099e3eba3441423d95c6e03e04664e22'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'active'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '09ae7aefd5184f8585ee5b7719a7b44d'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'student'
                            position: '2'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '0a61584264ef4fe8b94e32ce4c5ecc66'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'state'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '0a724ed2387a4304a19cda36a5adf8f2'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'approval_status'
                            value: 'draft'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_section'
                        id: '0a9df7c53973407b814c3b8de91acb41'
                        key: {
                            name: 'x_2320703_internma_profile'
                            caption: 'Student Profile'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '0b45a1f2b2a74aa88af397235d695658'
                        key: {
                            logical_table_name: 'x_2320703_internma_app'
                            col_name_string: 'assignment_mode,state'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '0b61860cabb946948466a08cbad478e7'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'acted_at'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '0bfa047d9eee48bd9981d277e5435e1d'
                        key: {
                            logical_table_name: 'x_2320703_internma_app'
                            col_name_string: 'placement,state'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '0c6598d0881040e1b8205669b28f70a4'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'program'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '0c7f66d5c4d14b62bdd19524d6e6952c'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'placement'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '0c9ee31240a94366b0760520683b0aa9'
                        key: {
                            sys_ui_section: {
                                id: '132a25e0ae8e4acf8e9416cf58b37a21'
                                key: {
                                    name: 'x_2320703_internma_req'
                                    caption: 'Placement Requirement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'description'
                            position: '8'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '0c9fdc61ed0f41fbaf51448821ae1110'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'academic_period'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '0ce0400337aa4773b7af3bf90aae3690'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'institutional_verified'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '0d3beca137264a6e9accc946e454bc39'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'application'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '0e95bf536d204d918ecacd4a34686b99'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'student'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '0f3a9dd836af4de2925d60c542b64e3c'
                        key: {
                            sys_security_acl: '7501e485fd114b118acb99074403bc9b'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '0f7d1c83b67f45d4a35a8c814b0974cd'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'reason'
                            position: '11'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '10612e6e3e39481895f7c1e1f2bf1fab'
                        key: {
                            sys_security_acl: '100279ec451e496191bb002ee42fc076'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '1100cb699d40430ebcfa991494852ad1'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'submitted_notes'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '11032ded29d44e2bb09351102a012162'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'active_pair_key'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '119009ec586c4f8ea79c809c118ed08a'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'placement_outcome'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '11cf6fe7b308496886e7a14465ea1a01'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '1214bcf8aed8430881965683cae1947b'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'number'
                            position: '1'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '129abbb2cf344e1bbba074dd95337351'
                        key: {
                            sys_security_acl: '030ae6d4930c4ad3a959c0c7668acdeb'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '12b341b00a2147458f3a327f6df7c36c'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'primary_adviser'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '131ead5d881c400d895553c4c3cb929e'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_section'
                        id: '132a25e0ae8e4acf8e9416cf58b37a21'
                        key: {
                            name: 'x_2320703_internma_req'
                            caption: 'Placement Requirement'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '13328b0a6b174a64a90546708dbd6265'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'state'
                            value: 'approved'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '133c70ee46354bfab49dcc70550fab30'
                        key: {
                            name: 'x_2320703_internma_placement'
                        }
                    },
                    {
                        table: 'sp_page'
                        id: '137ccedfb8804c9aa40c630713a581b1'
                        key: {
                            id: 'im_admin'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '142f8147bbd942a8b89003380f48e139'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'active'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '14516622d0c84ffab94eae81d09f9cbf'
                        key: {
                            sys_security_acl: 'c9f8e42ed45f4f6e8c84e0338351fd74'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '153e4fba6869465ea29721317f60d957'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '15cc82e0d860488595d8b1423524017c'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'status'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '162a0898a47e43b8a5f6d72e48f57d50'
                        key: {
                            sys_security_acl: 'f90aed3c0bac47a38380121eab243995'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '16436ed643c94facb872d6a9938f653b'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'matching_skills'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '1679eee3aa794c0a90fab0dd3336c1ba'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'managed_by'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '16f7a8823da74a52aef6027f2ba0e14e'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '1713f979581d4494aabf14788e79b245'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'period_key'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '179f0e84cbdc445aa447cc42d3d114ec'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'primary_adviser'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '17cf5d492d0d4d0f93debdbbc1a9ff68'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'program'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '19060d0368f141218a42029f97adfa71'
                        key: {
                            sys_ui_section: {
                                id: 'bec3bfccd0224050bac42d4a3a8626de'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Confirmation and Reminders'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'confirmed_at'
                            position: '5'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '1959e1a58b684c95a61b7107987ddf37'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'year_level'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '1a514e641b554c63866dbbd0f93d0cbd'
                        key: {
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'score'
                            position: '3'
                        }
                    },
                    {
                        table: 'sys_ui_form'
                        id: '1aa2f709f61b4a878d9eb61ffef6b4ec'
                        key: {
                            name: 'x_2320703_internma_profile'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '1ab65c6cd8434d42ac00fda3e49403cc'
                        key: {
                            logical_table_name: 'x_2320703_internma_enrollment'
                            col_name_string: 'section,status'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '1ac7121fab15498382f8b9a9b17cf660'
                        key: {
                            sys_security_acl: '8d6d1a42955748498c7bb7ed1bddb202'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '1ae0ed47fa074b48b3701875f8a2bda6'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'requirement'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '1b6c4ee1dd1d4cafaa7692c904ad11c2'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'program'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '1c3cac9c35b14ffeb4b2bc0971ba4ec6'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'skills'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '1c9b2483f65b440c9b7f7b2dfeced33e'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'acted_by'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '1d2ab49105f14188a5292e416feca208'
                        key: {
                            sys_security_acl: 'a810cca5c78647b08040a128e169f692'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '1e304c6a3bf44144b1bebf963021a755'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'match_lock_at'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '1e532a25e15d41919c64e1b1d3511c3e'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'profile_status'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '1e7857bd413a487592a5b54898598774'
                        key: {
                            sys_security_acl: '659255b8c0784614ad796b11127ae506'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '1e8ea744a84f436e866796b7ad8983ae'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'acted_by'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '1ebca2b85b7f41a08e027d88b6e542c0'
                        key: {
                            sys_ui_section: {
                                id: '132a25e0ae8e4acf8e9416cf58b37a21'
                                key: {
                                    name: 'x_2320703_internma_req'
                                    caption: 'Placement Requirement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'name'
                            position: '2'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '1f30812f2c294af38289893cd3fef34b'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'approval_status'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '1f4684b5827f47b192fecb65946ef49c'
                        key: {
                            sys_security_acl: '01bdc27346124ee4b843ddab494bca28'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '1f5c52a6cf054aaebcaee4acfeb1de5b'
                        key: {
                            sys_security_acl: '28fc439737e14b2aaf82068361d41ef1'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '1f7453fa52304895b2596e8f4007d4a0'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'semester'
                            value: 'summer'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '1fa3c9a99ab24bf38a34392629213a29'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'work_setup'
                            value: 'onsite'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '209e5433eb254cbbb9d5486cbc95d905'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'state'
                            value: 'awaiting_information'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '20c5ceca06b04c39a69a384b31674b20'
                        key: {
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'generated_at'
                            position: '7'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '20d6db0067ed473493f1ac59288f5586'
                        key: {
                            logical_table_name: 'x_2320703_internma_evidence'
                            col_name_string: 'application,requirement'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '20feb1b8ad844caa9bcb4e5701a9396b'
                        key: {
                            sys_ui_section: {
                                id: '0a9df7c53973407b814c3b8de91acb41'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Student Profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'availability'
                            position: '4'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '21515f9166924afdb6044594c210723d'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '21d45dcc50fe408aa2d6530fa343390f'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'assignment_mode'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '221d2d30f2f94fa0a8d1c55188b098c0'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'confirmed_at'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '22407c321b344cadbc5713eaa3896df1'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'state'
                            value: 'rejected'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '22ce756c2cf041768ac06d4955a034c4'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '22dcb6223f4144fd87b3285f40dcf08c'
                        key: {
                            logical_table_name: 'x_2320703_internma_managed_account'
                            col_name_string: 'user'
                        }
                    },
                    {
                        table: 'sp_page'
                        id: '237935067b974d7290aaaafc809bef98'
                        key: {
                            id: 'im_adviser'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '23db1d3ba9294b82b09150a4167389dc'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'notes'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '24421bb4079341189c338ff83794e9b5'
                        key: {
                            sys_security_acl: '4262131e8b03428da6ee5463d434dcff'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '24f23ed831ee40ceaa51a1c21675ed79'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'application'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '2533cc108df3417994bfcd9d59488dde'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'section_key'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '2539c2ae8f2c4e088566f0ffe6829247'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'adviser'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '257f34c6d2224ad38319b893c5059916'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'ownership_source'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '26096e53f8814f7399b4414f99a42b2e'
                        key: {
                            name: 'x_2320703_internma_app'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '26d24608697c4371bca2098d72ec3894'
                        key: {
                            sys_security_acl: 'ed346b43357040b1aa6895cbbbae393c'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '27044d79b59749a7b723c0054b895ded'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'status'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '27aaf3bd313149b8ba7471d48e39f1f1'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'action_type'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '28021d9333d841b09fa83c38aa9e93e5'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'min_year_level'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '282a562807a24a59b67ac00f24f95eb2'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '28d043e51772499ca8cb4fa82def84bf'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'adviser_request_notes'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '2a1199f5e1ae49bd9df72b920dd8e933'
                        key: {
                            sys_security_acl: 'c495554852b541838016e6f7604fee8a'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '2a4b828d91fd4fd3868f580023da2a5e'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'input_fingerprint'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '2afc9fe78a764d55a7e46f50a51ec700'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '2bc2bae812e2481699c268263fe33d77'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'submitted_at'
                            position: '8'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '2bd648b7e7a14ca995b606e1b0d56b2e'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'location'
                            position: '3'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '2bdb9c1f152b49268ce901a76629592f'
                        key: {
                            sys_security_acl: '33b28f5abe4c45a7882bb5663f04a76f'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '2c0e9d6ebeef4156984a51d4603b0ef4'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'program_required'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '2c3933991ccc457898a335c77d8b752d'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'status'
                            value: 'completed'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '2c3e7e7528d1424abff9b1852466a35d'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'semester'
                            value: '2nd_semester'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '2c7ccd4dc0684b0e90769732654e711f'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'verified_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '2cc123d64c044f4380af4f842872e486'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'requirement_type'
                            value: 'program'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '2d438e27e4fb4548907d4b20bd0673ac'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'status'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '2d543dded3284b11a3530c15d24ecacf'
                        key: {
                            sys_security_acl: 'ada136dcc692461fa61c4dac1dcbe428'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '2d757bf4e1db4137bfe159f853a2d2a7'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'verified_by_student'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '2d7d3ab0f1f24b4ab0ad6fb49b076391'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'student'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '2d8eba30813249859c09500fdd40917f'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'placement'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '2e14a1d462044318b4351e4088e09b54'
                        key: {
                            sys_ui_section: {
                                id: '132a25e0ae8e4acf8e9416cf58b37a21'
                                key: {
                                    name: 'x_2320703_internma_req'
                                    caption: 'Placement Requirement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'min_value'
                            position: '6'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '2eb1b14cfaea40bd8eaebabf67f8f918'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'placement_outcome'
                            value: 'completed'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '2f3878c92fb44e5db0cf90ef786ed00a'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extraction_status'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '2f753bb441a343e0ac2f4eff105ed384'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'work_setup'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '3001024662af4b36a0a6eceeac840b7e'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'mandatory'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '303017d58815499d902dd4895301b89c'
                        key: {
                            sys_security_acl: 'c3d0489bf33c4f22a48a08529acd078f'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '316e2b4865ff48d28be1b136e09c3c45'
                        key: {
                            name: 'x_2320703_internma_profile'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '317d2315672a45e6aa73b754a4b5ed14'
                        key: {
                            logical_table_name: 'x_2320703_internma_req'
                            col_name_string: 'placement,mandatory'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '318e7049945c436c88342ff775e38892'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'reminder_count'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '32338f002aef468297d375b6443e59f7'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '32459bc229de4a5ca70f87f3e47eb0dd'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'status'
                            value: 'active'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '325bc149f2544a8da6438ce2a85d4c2d'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.split'
                            position: '5'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '327939622cfe44debd1e4fe51e84a887'
                        key: {
                            sys_ui_section: {
                                id: '5a246244464d4c7ba1f238c1d20e3fed'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Document Extraction and Consent'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'extraction_error'
                            position: '8'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '32b22aa60b094971bb1b4fe99e1be9c3'
                        key: {
                            logical_table_name: 'x_2320703_internma_assignment_log'
                            col_name_string: 'application,acted_at'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '33e5720b2e9542f0839bbe560eb92667'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'skills_required'
                            position: '12'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '33fd67fbad0046ffa223c398b890edc7'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'latest_match_generated_at'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '3460ec34da05454da3bec4e48efa0385'
                        key: {
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'status'
                            position: '6'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '3479d817ceee4377a691145b75d78022'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'latest_match_generated_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '34eb90f46ccd49018bf62924cfa26804'
                        key: {
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.begin_split'
                            position: '0'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '35d2c9da548b424c9260078b9cc4c296'
                        key: {
                            sys_security_acl: 'a9b4653004c24a12bf1f84b4e73987f3'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_user_role'
                        id: '36adccf0236d4cbf823acfdbb32f048c'
                        key: {
                            name: 'x_2320703_internma.admin'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '36fae1dadca44101a9e078cb08486845'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'period_key'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '384048655ee64137bbb0b797ecacede6'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'last_extracted_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '38bb3d7654654b1eb68aeae9aa9353bc'
                        key: {
                            sys_security_acl: 'a19de04f2e594dfd915922bbbfd89971'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '39248f07321348f6902a6d14a83dd3ed'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'approval_status'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '3945dc48cbee4b4094452e2081ff67ec'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'student_resubmission_notes'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '39e2b42e7d60442988275e665eaac398'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'semester'
                            value: '1st_semester'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '3a1de426b9bf4371b8bf8b5659300fbf'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'outcome_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_form_section'
                        id: '3b0658e1a78f41be949708ec00636805'
                        key: {
                            sys_ui_form: {
                                id: '6d363cf597a94d5f9ab64c93793b22fb'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_form_section'
                        id: '3b0cf90234c84a1bb4d37688aa3d1391'
                        key: {
                            sys_ui_form: {
                                id: 'fbfcf40ede8b4b0487e5e652997ababd'
                                key: {
                                    name: 'x_2320703_internma_evidence'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            sys_ui_section: {
                                id: 'f542e7d0e9474b55b2473a17dcce1f37'
                                key: {
                                    name: 'x_2320703_internma_evidence'
                                    caption: 'Application Evidence'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '3b12d788023845ca844c76e55c4f55e5'
                        key: {
                            name: 'x_2320703_internma_profile'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '3b4420242f694cbeb17dbe40ff034837'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'assignment_exception_reason'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '3b46a62199b84cc09df7920c31c0b713'
                        key: {
                            sys_security_acl: '817e06bf2f1244fc94fd6dc66038c78b'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sp_page'
                        id: '3b480c5950464e418f0180a47bbb51a5'
                        key: {
                            id: 'im_home'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '3bc389f17bb74d089b05f5d2c3bafe5c'
                        key: {
                            sys_security_acl: '70d7c6e52b7e4ba58fc120a6f3690156'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '3bfe72aca5444d71b464233d9aced1e2'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'assigned_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '3c20ebecfdd249dbb20b159465591c88'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'last_reminder_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '3c27158e171b401298e64d1db83f6587'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'match_lock_token'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '3c2de4aa88544aad85ece7dc19b5b2b1'
                        key: {
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'eligible'
                            position: '5'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '3c5c4f03946647789b7754dcde6695d0'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'description'
                            position: '13'
                        }
                    },
                    {
                        table: 'sys_ui_form'
                        id: '3caf15b12b5b4899a968e946b6f65dc9'
                        key: {
                            name: 'x_2320703_internma_app'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '3dd3224ad2fc4dcfb930b173330e0388'
                        key: {
                            sys_ui_section: {
                                id: '0a9df7c53973407b814c3b8de91acb41'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Student Profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.split'
                            position: '5'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '3df25709107945e6bd92b94c7727362d'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'latest_match_batch_id'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '3e5d2fb517d24ee0a5f518f6ac990a1a'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'latest_match_input_hash'
                            language: 'en'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '3ee0043303144345af2c3a88ed3af80f'
                        key: {
                            name: 'x_2320703_internma_app'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '3ff562e77b3f4c19b1a8398792b8bfe4'
                        key: {
                            sys_security_acl: '1e619585a3db4ae7a28fd9d3815d29a0'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '417412d2ece4430994f69122fb6bb45d'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'submitted_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '41966ec195474c6098796aa0bed966c3'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'end_date'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '41f3fd797dad487fa1e7ad60f3adbb14'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'program_required'
                            position: '9'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '423a8ed98c714dc2ab774e39799aec34'
                        key: {
                            sys_security_acl: 'fbfdde1c00a94593bc07cc748172870d'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '425afde52f3d475c8205704715bca144'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'approval_status'
                            position: '6'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '42772b207ce041e9830dcff75d2f4cc2'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'managed_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '427b19442936414c8daabf2eed880daa'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'requirement_type'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '43a4107dcbd042079fba3068f8afe11e'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'placement'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '43fe8ab9e38c4a68b208cacfe76fb3d1'
                        key: {
                            name: 'x_2320703_internma_evidence'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '4430a41e9fb84517860e3d2901a58bce'
                        key: {
                            sys_security_acl: 'af829ec0eafc4d6bacc08d5e6a0ab322'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '444807d8bae542afb88b81419c719d99'
                        key: {
                            sys_ui_section: {
                                id: 'bec3bfccd0224050bac42d4a3a8626de'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Confirmation and Reminders'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'last_reminder_at'
                            position: '8'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '44da40f087fe4183aba22e3d59a872f7'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'reason'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '4588832c73ef46de83c945d80303cdb2'
                        key: {
                            sys_ui_section: {
                                id: '5a246244464d4c7ba1f238c1d20e3fed'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Document Extraction and Consent'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'consent_timestamp'
                            position: '2'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '45d7ee37cb8645459dfa037d453b9ddc'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'year_level'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '4739a772d4854aa5ba2d3bb95386a983'
                        key: {
                            sys_ui_section: {
                                id: 'f542e7d0e9474b55b2473a17dcce1f37'
                                key: {
                                    name: 'x_2320703_internma_evidence'
                                    caption: 'Application Evidence'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'notes'
                            position: '9'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '476e2350533847b8b138765467d99bf7'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'placement_outcome'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '47d361f9dd464f1a983889faa7dc1550'
                        key: {
                            sys_ui_section: {
                                id: '132a25e0ae8e4acf8e9416cf58b37a21'
                                key: {
                                    name: 'x_2320703_internma_req'
                                    caption: 'Placement Requirement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.end_split'
                            position: '7'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '48b33399f55e44dc96305cf211f301ce'
                        key: {
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'placement'
                            position: '2'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '491c683533bd4db580400c6c97d8dff1'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'status'
                            value: 'active'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '49371452ac884ded86b670c841dd2044'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '494112390f374ad286a2775157560a4d'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'breakdown_json'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '49875f812ddd44d6bb35790cd26915b9'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'status_reason'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '4a5e4463fd8e448989653137d7766005'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'name'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '4aee52cb6a344e6cb546b53503ad7163'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extraction_status'
                            value: 'completed'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '4afcfa19d08e428dba1a9ca31344145e'
                        key: {
                            sys_ui_section: {
                                id: '0a9df7c53973407b814c3b8de91acb41'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Student Profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'preferred_industry'
                            position: '7'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '4b27988cf03648b38747b27d13bdc3b7'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'host_acceptance_ref'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '4c1df55e1f994904ae97d03552714ac1'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '4caddd6d9ed74622937b796099028d46'
                        key: {
                            sys_ui_section: {
                                id: 'f542e7d0e9474b55b2473a17dcce1f37'
                                key: {
                                    name: 'x_2320703_internma_evidence'
                                    caption: 'Application Evidence'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'verified_at'
                            position: '6'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '4cb32f9e2e194012bf21ae05a17a278c'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'status'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '4cd10681a5ed47ef981670c5d6a13209'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extraction_status'
                            value: 'not_started'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '4d4e0f223cd74f05a3ae25a8746848f0'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'consent_given'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '4d7c4dfb9e85430384f769ae71f9c642'
                        key: {
                            logical_table_name: 'x_2320703_internma_academic_period'
                            col_name_string: 'current_period_lock'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '4df8f192ce09481eba368eff3bb13618'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'organization'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '4e084986c6b04b06b20235e60062d09e'
                        key: {
                            sys_security_acl: '2965671cb70b4638a0a750cf82445809'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '4e7a8924ef954ce9bb0f6e9f49af3c09'
                        key: {
                            sys_security_acl: 'ea474aadf2f747cabffd957b8e7ad900'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '4ea81ae53b974f49aff577ed2d3eaf72'
                        key: {
                            sys_security_acl: 'd0bbe81d93a94ef691984556dae52e10'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '4f17a2450b234537bc4741b319b388ba'
                        key: {
                            sys_security_acl: '328fd754cb1f435a98341407ce2fbeab'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '4fcf8b2994cb407ca0845dcf30e3a28a'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'failure_category'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '4feee840b07f4ed2b593ddd6473a11e7'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'academic_period'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '513be13c53424bb48bf50760c4fc2b2b'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'academic_period'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '523f323b8dc74ceaad4753eabec14505'
                        key: {
                            sys_ui_section: {
                                id: 'bec3bfccd0224050bac42d4a3a8626de'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Confirmation and Reminders'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'outcome_at'
                            position: '7'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '52edf3d90cc94c489d6b40f4e8c174f7'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'placement'
                            position: '3'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '53168ca976344b81b3bd5f8dc7f9646b'
                        key: {
                            sys_security_acl: 'ee6c638533e343da995dff5b185a6db8'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '536254536f5c4846935b31a9981d0a48'
                        key: {
                            name: 'x_2320703_internma_req'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '53c906810ee7449fbe15ffbe0917a936'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'managed_at'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '549493a1cbe64310a2dd6f5343ea2703'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'year_level'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '5542fc29126145d7b5d5bdf6296a7c0a'
                        key: {
                            sys_security_acl: 'f8d9c286e93d414eb28b27d5e63cc1a0'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '555d29376a4a4a3f90f5293da41dd6b5'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'status'
                            value: 'active'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '55edad83efdc4ce7a3cc6186352bdd26'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'latest_match_source'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '562a57819fad465888df2e800c0350b0'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '571d5f662c254d608c10f08d0775c49f'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'student'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '5738496d31f34e35a280a7f5fa7e05dc'
                        deleted: true
                        key: {
                            sys_security_acl: 'aa14bf0dd1594ca4836683f1dfb9dc99'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '57b06d4bb53d4b0f840929fd6c7822b1'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'user'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '5848af687f084fcd9ef9757c2330fd75'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'latest_match_checked_at'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '5859d07fc7924007b6701c7881329338'
                        key: {
                            sys_security_acl: '3e279c69a19a47cbbfb21d7ca8c84a3c'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '585c5a9b266744d4beb111af96f32d0b'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extraction_status'
                            value: 'failed'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '58cc8963c461426b9e74eec86eb9dc55'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'preferred_location'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '59290ac90dc744d48f1deafd05937d77'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'consent_timestamp'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '593c9642b5bc447098b13d6e3e34b4da'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'profile_status'
                            value: 'draft'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '59f8d1ad77b0417f83eade75c4aa7a0a'
                        key: {
                            sys_ui_section: {
                                id: '132a25e0ae8e4acf8e9416cf58b37a21'
                                key: {
                                    name: 'x_2320703_internma_req'
                                    caption: 'Placement Requirement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'requirement_type'
                            position: '5'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '59f9e50fac2141728837f7b525e66df8'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'enrolled_by'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_section'
                        id: '5a246244464d4c7ba1f238c1d20e3fed'
                        key: {
                            name: 'x_2320703_internma_profile'
                            caption: 'Document Extraction and Consent'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '5a99a0c1570642b3a434d78fa3913000'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'application'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '5bb924a3beba4b5cb1c0dfd66ad6dd78'
                        key: {
                            sys_ui_section: {
                                id: '5a246244464d4c7ba1f238c1d20e3fed'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Document Extraction and Consent'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'verified_by_student'
                            position: '3'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '5c7f42e4b3a2478e9985d23445cc04a6'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'student'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '5d9d74688925487eb9a67799aad21fab'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'verified'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '5e04e7370e2d472b82af81806e2812b3'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'requirement_type'
                            value: 'other'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '5e143de076c3496e82a4063b814a1081'
                        key: {
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.end_split'
                            position: '8'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '5e6d6e343e2f4b38b3222e150502c423'
                        deleted: true
                        key: {
                            sys_security_acl: 'c8f4cea56c9949b1998018a9d0c6185b'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '5e778703040f4b9fa9b4ebaac5943357'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'deadline'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '5ee508bfdac54975b73a288849a6cd5a'
                        key: {
                            sys_ui_section: {
                                id: 'f542e7d0e9474b55b2473a17dcce1f37'
                                key: {
                                    name: 'x_2320703_internma_evidence'
                                    caption: 'Application Evidence'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'application'
                            position: '1'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '5f7b3e5c0f2645d19bdd174a14f16cda'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'verified'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '604d7d1f6a42430ea94217e3435c1515'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'duration_ms'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '6090f28d19ec44dc9aa6f220fe109fd1'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'reason'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '613b7e6ed9414840b86b37d733393bb7'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'name'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '61b8f96f4ea24d539b7c6f3e02add24c'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'active'
                            position: '7'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '61dfad44623440f899b5d93e1aa3433f'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'description'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '626ed05e7299442998ecd5de2147de11'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '6284befb57364642a1150f66f66f7ae9'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'generated_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '6329e4c7b0874d9f99dd5a1a6496979c'
                        key: {
                            logical_table_name: 'x_2320703_internma_section'
                            col_name_string: 'section_key'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '64c225b1e99442f6b0f2af444a43726c'
                        key: {
                            sys_security_acl: '8b5f5432831f4d6297a3997cb8ad84b1'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '64ff73a327d944ab8b70c57e6d4ad274'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'latest_match_input_hash'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '657b98cb85674e3c9e718f29c89fad89'
                        key: {
                            sys_security_acl: '6596fb382097429792266d4c1dec12a9'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '657c1bb9d69149b6af1c2fe319cc730d'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'active'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '65884268221741a88a46e886290e738b'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'title'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '65f9f5e6e43f4e6c9bb48bfabe2a2986'
                        key: {
                            sys_security_acl: '2f32ab4eb82d4edf91f387ebb2ae6e8f'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '675c13fc446947ee8746145c0979a5b8'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'match_lock_token'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '67b2dc82b6a7427585d7707ef1437dfc'
                        deleted: true
                        key: {
                            sys_security_acl: 'c79ba567ad5d4795a0110c8f07c2420f'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '6857cb996c304a808a6cad693751f3f7'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'capacity'
                            position: '8'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '6873eaa08f3f43e3ba384ff1cbd07c90'
                        key: {
                            sys_ui_section: {
                                id: '0a9df7c53973407b814c3b8de91acb41'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Student Profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'skills'
                            position: '10'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '6874e8de8a4547fdb4b22d0da5a7a781'
                        key: {
                            sys_security_acl: '53b170bf85ca4b748717c273d5e9b6ad'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '68d05b6e8e16454db9556eb611bae80f'
                        key: {
                            sys_security_acl: '9ba81c12f1f645c198667e408a8a94db'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '68d3ec549b4b49489a1d6646c8ff75d9'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'ownership_source'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '69031b8394ed425f9a0770e97f221416'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'action_type'
                            value: 'manual_assigned'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_form'
                        id: '695888c51b384ffdbf2f972d815e5f6a'
                        key: {
                            name: 'x_2320703_internma_req'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '696451cc118846eca8d14d66a0915de6'
                        key: {
                            sys_ui_section: {
                                id: 'bec3bfccd0224050bac42d4a3a8626de'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Confirmation and Reminders'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.split'
                            position: '6'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '6a9a92b7b5b54af0879d9f05d2568a73'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.split'
                            position: '5'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '6aadb97ef03c4c6198cc4295010ba648'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'host_accepted'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '6b56e3f107394912b04c65518cca6825'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'title'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '6b7b73cca3af485b98ec7a9de38d6a34'
                        key: {
                            sys_security_acl: '8dd61a1aaf904c9ca4ad55776e184f20'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '6bd4886cdfc94d069079b94b08171ffd'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'host_accepted'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '6c6b9717c6974b29be498bba59df5459'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'placement_outcome'
                            value: 'not_placed'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '6cad5b5752e744a5baec8b97e37938a8'
                        key: {
                            sys_security_acl: 'cf2ec4da1f1e42f7b80393ec95beda1e'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '6cbdf81f83044c9daa1b655f6e5083ad'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'active'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '6ce92d5292254a04b8c5df5c60684e90'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'provenance'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_form'
                        id: '6d363cf597a94d5f9ab64c93793b22fb'
                        key: {
                            name: 'x_2320703_internma_placement'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '6d45724378e04d9b9a6c8e786d354a2f'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'semester'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '6d6ad26703924585829040fbcef6f7ed'
                        key: {
                            logical_table_name: 'x_2320703_internma_rec'
                            col_name_string: 'student,score'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '6d6d80eb14f84595bd920be7e7b0777f'
                        key: {
                            sys_security_acl: '02c09c12e346455eb7010056f9cce38b'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '6f3104c0706949e280d30073cb50ea21'
                        key: {
                            sys_security_acl: 'c73528d8abc84e059f3cb4f1a61e0868'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '6fbd756cb00d4ece9a31088e8c3227ab'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'state'
                            value: 'withdrawn'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '7043c15e1965478492ee0ac7b8b1c0e0'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'reviewer'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '708d363f4fbe46699ec6b80f583fb800'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'reasoning'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '711d8c53745442e3ba5a9ea700a5787a'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'error_message'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '715057fa64024efabec6386f870e7416'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'section'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '7166b43c070242619d10ce3b738aab8f'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'generated_at'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '7186e2a313b84c579124d9b9b9478aff'
                        key: {
                            sys_security_acl: 'a0e9129d7d1c4f88bc7046c975a9ea45'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '71884102d1074f83bdc11437272dc368'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extraction_status'
                            value: 'verified'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sp_page'
                        id: '726ecf38ae27498ba4ed369648fe5f06'
                        key: {
                            id: 'im_login'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '72bbf7cffd0b4cb4891ac33889c3ba44'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'previous_adviser'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '72be5c4116f44b62b9e8c9f8454302b7'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'input_fingerprint'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '72e498a04dda4ede9ec2431af749714a'
                        key: {
                            sys_security_acl: '46998d7dd29a4270bc5c0d1ce01b7cf6'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '733a3b696c7045f68aac7bd2af5253bd'
                        key: {
                            sys_security_acl: '4a7af5100b1142b4a75f903aafca76f1'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '73dd6ef7bdcc4a07b0c40f3b58d03b81'
                        key: {
                            logical_table_name: 'x_2320703_internma_app'
                            col_name_string: 'adviser,sys_updated_on'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '73f8d22ba0184a998cf4867ce8f8bffb'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'decision_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '7422844f9a7e402ba8c790f98371fa35'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'assignment_mode'
                            value: 'automatic'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '7424396fdedd480a85abb83fbd3b242f'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'decision_at'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '74f67d3e3767495f9eb1cc9504d8dc10'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'confirmed_by'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '768ed9c10f8e4474a2fdef7ff296f752'
                        key: {
                            sys_ui_section: {
                                id: 'bec3bfccd0224050bac42d4a3a8626de'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Confirmation and Reminders'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'active_pair_key'
                            position: '10'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '77811af5ffa846409d9e15850d43a960'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'host_acceptance_ref'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '78568cadfedf4d63afaf1265984174ec'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'submitted_notes'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '78cd545d662d467f8258dd0d8ce68f6a'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'assignment_mode'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '791f3e1aeb834ae799f152f469679150'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'approval_status'
                            value: 'approved'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '793841dcd00d4b73b08b86a339241fd8'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'mandatory'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '79f53ca1794340c4b1303612e6e4235a'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extracted_overrides_version'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '79f7ce72863d4bf7863c9f54bb775a5f'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'error_message'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '79f8ec57bf064db2b476143432f12165'
                        key: {
                            sys_security_acl: '162364452be44fa2be9f5284e44a3d3b'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '7a97533e1ecf42429fa34101cd7b101a'
                        key: {
                            sys_ui_section: {
                                id: '132a25e0ae8e4acf8e9416cf58b37a21'
                                key: {
                                    name: 'x_2320703_internma_req'
                                    caption: 'Placement Requirement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.begin_split'
                            position: '0'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '7aa84eef8235409ab1d017ec9a9b3c62'
                        key: {
                            sys_security_acl: 'c5c694e6eb0b49c19f16f5101bc5380d'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '7ada81ca1dda4b759e1703f8e844c06b'
                        key: {
                            sys_security_acl: '301a1cf7b1734adcac1665ce89f45bb5'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '7c054e4aa4ed424c86417414b774131d'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extraction_error'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '7c7352f369ac4fe8ab3bfbe2efa241ab'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'skills_required'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '7cfc5a12ec874110a860d51e50ca9de1'
                        key: {
                            name: 'x_2320703_internma_section'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '7d36720e464e40b790646e34d8f8a264'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'name'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '7dd79fad9f914e7baf17382e1ebe5351'
                        key: {
                            sys_security_acl: 'd699ddbe03eb4bbbad9b47a31edb448b'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '7de5cc05be9846d583ab38e03c06d73a'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'work_setup'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '7e0c8ae9473348bf8b1d0f4785f26b45'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'score'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '7edd0b7a9b6146f1b8774166d80bad8b'
                        key: {
                            sys_security_acl: 'a903af05f6e54b1c93bae66a79c8651f'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '7f2ae7bba906468c927f22bc7b5b56fd'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extracted_overrides_json'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '7f3572501f2b4abc97e0467675cd86cf'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'managed_by'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '7fc0df9897744787bf522db044a6e1ca'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'section'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '805107a0ec1d4463bdd149c02f9bbd05'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'assignment_mode'
                            value: 'none'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '8059d314f6c54439a36b1cab9f62fc29'
                        key: {
                            sys_security_acl: '1e95b7815ce94e6e8804195d4f300bcd'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '8081bf00c4814c278c613cc318d6c0bc'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'student_resubmission_notes'
                            position: '13'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '817ea3c900094484ba398873a4ffabea'
                        key: {
                            sys_ui_section: {
                                id: 'bec3bfccd0224050bac42d4a3a8626de'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Confirmation and Reminders'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'host_acceptance_ref'
                            position: '2'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '82048849d6ff449a845f42be6ad9dda7'
                        key: {
                            sys_security_acl: 'd1e4efc3f26242bf824a1f6708a78671'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '8253649e31574533acb695ac7a94f42d'
                        key: {
                            sys_security_acl: '3194199a928b4ac6b30f1146f0b7360b'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_form_section'
                        id: '826fed5ee7fb424fa3411d7a8def537a'
                        key: {
                            sys_ui_form: {
                                id: '1aa2f709f61b4a878d9eb61ffef6b4ec'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            sys_ui_section: {
                                id: '5a246244464d4c7ba1f238c1d20e3fed'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Document Extraction and Consent'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '829a919268234b44bfe337f24820478c'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'user'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '8377fd8f83aa4bef8b01aacb135ee81f'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'consent_timestamp'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '83960d2cad854f9f875d52ca46dfb978'
                        key: {
                            name: 'x_2320703_internma_placement'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '83a1f0424fbe45d28c94302c3ff34f88'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'adviser_request_notes'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '83b2f1f6c4354f2199af85def90af4e9'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'active_resume_attachment'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '83d4ea46c38d438b94086e947ff85244'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'last_reminder_at'
                        }
                    },
                    {
                        table: 'sys_ui_section'
                        id: '843515b572a64c8e8a3894fde9318f48'
                        key: {
                            name: 'x_2320703_internma_placement'
                            caption: 'Internship Placement'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '847df3b740ac438ca811b2364bc74a0e'
                        key: {
                            logical_table_name: 'x_2320703_internma_profile'
                            col_name_string: 'user'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '848c7f4ce88747ffb1d9d3abc529d55e'
                        key: {
                            sys_security_acl: 'c2448cb64ad345318dc209fd2895a30b'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '848e16cfb71444ec831befba2e8e8ed1'
                        key: {
                            sys_ui_section: {
                                id: '0a9df7c53973407b814c3b8de91acb41'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Student Profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'year_level'
                            position: '3'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '850b106090364dab9c5017d29c355530'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'status'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '858e745005c643e7a1916b45bd17f120'
                        key: {
                            sys_security_acl: '7c4e1302808d46f2b32ab3a806bfa022'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '85e8ce52dbe14ab1a65d88b2d6ff5c5f'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'reason'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '88a4e0c088a74d3ea7048e123c49f429'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'current_period_lock'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '893725a32b51484681e5fd61aebe41e7'
                        key: {
                            sys_security_acl: '6596fb382097429792266d4c1dec12a9'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '898c0654e8d443a29748b50a7d549748'
                        key: {
                            sys_security_acl: 'bf4603a0097240ed8acae57702f21190'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '8a2e7589841e423c8e61feff23b58f9f'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'interests'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '8a40f13db6c04d84987956a8d0a0b265'
                        key: {
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'reasoning'
                            position: '11'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '8b16a986490b45f7ba316b4d23e2a319'
                        key: {
                            sys_ui_section: {
                                id: 'f542e7d0e9474b55b2473a17dcce1f37'
                                key: {
                                    name: 'x_2320703_internma_evidence'
                                    caption: 'Application Evidence'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'submitted_notes'
                            position: '8'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '8b830da1f6f24ec4a7c50f091664745c'
                        key: {
                            sys_security_acl: '16e9dda6d4b1491eb0de469bfa2e03ab'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '8bf894f7fe5642efa0c43a13a42678b6'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'requirement_type'
                            value: 'document'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '8bffb911e916417599f04f05c2509a3d'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'decision_at'
                            position: '9'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '8ca74ca38bf741429178e9962980cef8'
                        key: {
                            sys_security_acl: 'a410e1dd9dbe485cb72c645f97e808d5'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '8d50c85ae30f481cb17ae8f1bb7bbca2'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'latest_match_status'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '8d86eaa47fad456793fbaba41deba534'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'academic_year'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '8e206784e6a14fcebc4cd85e86ea5582'
                        key: {
                            logical_table_name: 'x_2320703_internma_placement'
                            col_name_string: 'approval_status,active,deadline'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '8eb9f23340cf4465a98752ca747ed904'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'approval_status'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '8ee350cf6fea4d89bdb3113ebee682d0'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'year_level'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '906e47e24c2e40afb76a74f8491f0cc3'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'status'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '90929cdd42e744f9b0ccc9aebf492879'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'assignment_mode'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '91bcb0bd4a07448c8f64a967ab3b84aa'
                        key: {
                            sys_security_acl: 'caba9325fa8c44139635b5908d6983e4'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '926af0da743b4dc59646c17b303f8cdb'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'requirement_type'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '935ee9d2a5a44572afa8c601a9d2103f'
                        key: {
                            logical_table_name: 'x_2320703_internma_managed_account'
                            col_name_string: 'account_type,status'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '93609a2b5da4475fbc9773fd70c4edb2'
                        key: {
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.split'
                            position: '4'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '93c67e86e23f49bd93cf0f75b961cf9b'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'status'
                            value: 'draft'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_form_section'
                        id: '946b854f58994a80ae977d2e181c45f7'
                        key: {
                            sys_ui_form: {
                                id: '695888c51b384ffdbf2f972d815e5f6a'
                                key: {
                                    name: 'x_2320703_internma_req'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            sys_ui_section: {
                                id: '132a25e0ae8e4acf8e9416cf58b37a21'
                                key: {
                                    name: 'x_2320703_internma_req'
                                    caption: 'Placement Requirement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '946d202b5ac1427daea4657da8500834'
                        key: {
                            sys_ui_section: {
                                id: '0a9df7c53973407b814c3b8de91acb41'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Student Profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'program'
                            position: '2'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '94780022392d42e3a50811c9a88204ab'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.begin_split'
                            position: '0'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '94b434c829f24c189a64179552ab03cf'
                        key: {
                            sys_security_acl: '722547b1e8ec48e6a131d526e9684bdc'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '94cdf59d8d0b40fba17c436a2ffbdfbe'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'name'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '94f9e47da6e84d44a10ba4d1ab8daa7c'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'account_type'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '950caaef477744608632845c34895c14'
                        key: {
                            sys_ui_section: {
                                id: '5a246244464d4c7ba1f238c1d20e3fed'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Document Extraction and Consent'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'extraction_status'
                            position: '5'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '95480df70abd4551b3081abb29c9544e'
                        key: {
                            sys_security_acl: 'e1ba6d4b2ffc4da5b52c7872fee85073'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '9578119131534a3d97637d1168178b8d'
                        key: {
                            sys_ui_section: {
                                id: 'bec3bfccd0224050bac42d4a3a8626de'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Confirmation and Reminders'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'reminder_count'
                            position: '9'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '95866f095c654ebc9d06e2a2cf004ac3'
                        key: {
                            sys_ui_section: {
                                id: '5a246244464d4c7ba1f238c1d20e3fed'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Document Extraction and Consent'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'consent_given'
                            position: '1'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '95af11ffce6e43f698c0d18e579693bb'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'capacity'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '9658a3fd3ce8420b8505d1134cc25182'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'failure_category'
                        }
                    },
                    {
                        table: 'sys_ui_section'
                        id: '967e8b01ad0d49578c367268c0e90d79'
                        key: {
                            name: 'x_2320703_internma_rec'
                            caption: 'AI Recommendation'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '9719bf25879145f6bc303a9ba84c38ef'
                        key: {
                            sys_security_acl: 'cba960abaa0a4b09b09a76578584c691'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '9728623718ed49c284b0c9b715ebcc80'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'latest_match_checked_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sp_page'
                        id: '973688ac405d447ba7581e95d3feed24'
                        key: {
                            id: 'im_applications'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '97511335f87f47558a10fd62016bd4df'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'placement'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '97705af3b6c6456cb9295e427c2200ab'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'section'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '978dae4c6c0648dd933a8623bd11d574'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'work_setup'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '97aea89993c0407b951912f6d9e8a730'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'placement_outcome'
                            position: '7'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '97f0843343654acdab9f74d2c4d4a686'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '98235a21ba7f4c9ea889ebe44ca697a7'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'new_adviser'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_number'
                        id: '98366595ff1d4e1986cd3f7aa91f8e9a'
                        key: {
                            category: 'x_2320703_internma_app'
                            prefix: 'IMA'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '9863397648c64821a293eb80c97de66c'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'profile_status'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '98ea0e74b2914b8382a4eaa86e1f5e39'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'last_action_reason'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '993ca2dff49e457786265264ca2a1e00'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'action_type'
                            value: 'reassigned'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '994b6eeca86b47f6b10ca063e63c05e4'
                        key: {
                            sys_security_acl: 'ada136dcc692461fa61c4dac1dcbe428'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '996a745945e146a995fb5f8293fcea46'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'deadline'
                            language: 'en'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '99c81de3029541d5abce9daa2e3ecc6f'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '9b3edf5c18ed446091acac566c2b95eb'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'semantic_cache_json'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '9b55b3894d1d470b8033c0212865394b'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'requirement_type'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '9b6dfbb1d2c74f568d3f5f32a6de1c84'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'action_type'
                            value: 'auto_assigned'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '9b76e51636c647bd86db437196c42f20'
                        key: {
                            sys_ui_section: {
                                id: '5a246244464d4c7ba1f238c1d20e3fed'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Document Extraction and Consent'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.split'
                            position: '4'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '9b92e131e99b4c1bb0115c7ae0d60d7b'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'user'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '9bf43219872e48519af2862ec3d8ab4f'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'action_type'
                            value: 'manual_fallback'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '9c40defa198a4ee293b57e469f23cab8'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'organization'
                            position: '2'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '9d3da5f4fb464b50bc102b9779630991'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'placement_outcome'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '9d8230e44f3744e2a7c4c38900dd4a43'
                        key: {
                            sys_security_acl: 'cda27feffb3d4f6da5135d97517ec69f'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: '9e019323cdc1453885000607dcaeb640'
                        key: {
                            sys_security_acl: '6bbb141addb0449094095517ec9d1a26'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '9f1351d233c8410eb42ba01a5d1cc05f'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'adviser'
                            position: '4'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '9f26088ac91e433aaa9967d40936597b'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'assignment_mode'
                            value: 'manual_fallback'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '9fb48daa25f74a7aa535c21bb672b8de'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'academic_period'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: '9fc8131ec25c4f979e4b742f1dd0d981'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'title'
                            position: '1'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: 'a04a014962e446e28dba88004db7d38e'
                        key: {
                            name: 'x_2320703_internma_rec'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'a0bd4a41c7014e9e88c4200c6e971fd8'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'placement'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'a10487a627fa421d90eecc2af210c8b3'
                        key: {
                            sys_security_acl: '0572f210fc7f4538ba9368de26610cf3'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'a10b8bd4e0c24328bb4a90403f0452bb'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'section'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: 'a11e567d4f52445cbd6da0b519710d86'
                        key: {
                            name: 'x_2320703_internma_section'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'a14d310a5dec4b02ab272c2d444cbd21'
                        key: {
                            sys_security_acl: '9c08c2920e1f470da08bcf6b90ea1acd'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_form'
                        id: 'a15a2317958743fcabf984e584f256eb'
                        key: {
                            name: 'x_2320703_internma_rec'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a1788b215ae64a628705f99bb906ab93'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'student'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a182e14f14494400badc3340f38df90c'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'preferred_location'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'a1ff1858247c453ba12b68cc27547905'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'account_type'
                            value: 'adviser'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'a2e2f8160e80426ba33d9c8f490786d4'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'description'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'a2ff95e6eccd432b8f818bff948b10f7'
                        key: {
                            sys_ui_section: {
                                id: '132a25e0ae8e4acf8e9416cf58b37a21'
                                key: {
                                    name: 'x_2320703_internma_req'
                                    caption: 'Placement Requirement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'mandatory'
                            position: '3'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'a31d926fd90f43b4bdda59b2601945ce'
                        key: {
                            sys_ui_section: {
                                id: '5a246244464d4c7ba1f238c1d20e3fed'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Document Extraction and Consent'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.end_split'
                            position: '7'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a37dc6e3b4c04f76bc0cad4862103fe5'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a3824c6cc85e46af889248162710d416'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'availability'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'a57cac48d6ba4e78b4b8eb78d4b9ad76'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'number'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'a5dd68c4627345fd9ffff5fd875d8c94'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'outcome_at'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'a6128fc591024e32a1f8c3a6a11f6b1f'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'missing_requirements'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a654fd20bdf0487fa43256446763de96'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'description'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'a6a43bac01f440b0a558ecdff6169462'
                        key: {
                            sys_security_acl: '410b2d12ef57480db0d7f4adf6a77ba7'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'a6cb38f389c44008a826bb181e9c2660'
                        key: {
                            sys_security_acl: '5006d92d03e4443cbf1d49775e4ffde6'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: 'a808f548faca48ee9f2f78e6d971951b'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'account_type'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'a86873f0cf904bc69bb7bdf03530cfbb'
                        key: {
                            sys_security_acl: '73223e86483f402fa62082466fda4aa9'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'a999f8ff21cc47b3835e0a4bd5f34c10'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'state'
                            value: 'submitted'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'a9a32671cf094100b59bcd66aea211be'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'requirement'
                        }
                    },
                    {
                        table: 'sys_ui_form_section'
                        id: 'ab22d819870a4d4f9005062f50b5605b'
                        key: {
                            sys_ui_form: {
                                id: 'a15a2317958743fcabf984e584f256eb'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'abbe02537c674ac5b10a594f83d63887'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'preferred_industry'
                        }
                    },
                    {
                        table: 'sys_user_role'
                        id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                        key: {
                            name: 'x_2320703_internma.student'
                        }
                    },
                    {
                        table: 'sys_user_role'
                        id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                        key: {
                            name: 'x_2320703_internma.adviser'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'aca6e15338724e928432ec54066cbecd'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'notes'
                            language: 'en'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: 'acbbf065a626494dba2cad37f917ed8d'
                        key: {
                            name: 'x_2320703_internma_req'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: 'ad1065ce237546baa3189428e52c6126'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'state'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'ad1e45509a684ddf862bb34df8d54647'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extracted_overrides_json'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'ad7abef4ee5545efa586c173b654fa2b'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extraction_status'
                            value: 'processing'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'adc737764e1344f488e9cff5a0756710'
                        key: {
                            sys_security_acl: '8d3b8412530949c09c50be103ed06f8f'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'ae222d366cb445c7b2e93d5daeede822'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'reviewer'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'ae8fa5e2e5fd438b9644a553c76b9ef5'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'enrolled_at'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'af559b13fe894f5b9c60129c68664f4d'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'verified_by_student'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'b032a1266deb4c2eb7e3f66d777a0586'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.end_split'
                            position: '10'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'b0502f7e12344470a9ece059b1fae9bd'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'skills'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'b06ce623492740779b1593676def8780'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'latest_match_status'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'b0782a9dc8b24eb3984ad18fd81fc178'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'b0b6580ed67b4f778074ff59eccacfc4'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'consent_given'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'b139fca604384da4b5d46f69188caa76'
                        key: {
                            sys_security_acl: '4bfca3cdf98e47fbb951af8891f6c245'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'b13cad7d82f848b0987cdc3914d578f5'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'match_lock_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: 'b1488c37a35442158ecb7672a24207b8'
                        key: {
                            logical_table_name: 'x_2320703_internma_enrollment'
                            col_name_string: 'active_enrollment_key'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'b18c6312f4d3449bb2d884e72f94c854'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'b23eefca4ce947f38e28bb2414adc4ce'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'status'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'b25ea853944c4ff49dee9263c64df0f1'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'academic_year'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'b27c26c292844450abd5bb4ce0212b8d'
                        key: {
                            sys_ui_section: {
                                id: 'f542e7d0e9474b55b2473a17dcce1f37'
                                key: {
                                    name: 'x_2320703_internma_evidence'
                                    caption: 'Application Evidence'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.split'
                            position: '3'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'b29e65a6ff464d07ab66543a7c5e82a0'
                        key: {
                            sys_ui_section: {
                                id: 'f542e7d0e9474b55b2473a17dcce1f37'
                                key: {
                                    name: 'x_2320703_internma_evidence'
                                    caption: 'Application Evidence'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.begin_split'
                            position: '0'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'b2cbb3c9f9b240f189b577f9782f710e'
                        key: {
                            sys_security_acl: '2aab301d311942e6b21aad7d9e5ccf15'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'b2d8105234fe4b759a346427dd6bbebb'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'latest_match_source'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'b2eb58e344ff451382ef4b2a345422a5'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'withdrawal_reason'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'b2f39ecc9aa44d27a5f337c9ebc75a18'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'status'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'b3333ca79b824c8a875fccc48e39ba79'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'matching_skills'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'b3cc4f4b2086419a9f3af30869266fe7'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'name'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'b3d994fdc74c42ffb1c999c915274692'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'profile_status'
                        }
                    },
                    {
                        table: 'sp_page'
                        id: 'b4e1c491885e4ff8954d508da40d9726'
                        key: {
                            id: 'im_placements'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: 'b698707134e94bb99a9bc0726d44a468'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'b8e2c3d3fdd34862a54443c687cac4c4'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'b9379edeb86c4cd3b401b955c07cd1e8'
                        key: {
                            sys_ui_section: {
                                id: 'bec3bfccd0224050bac42d4a3a8626de'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Confirmation and Reminders'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'confirmed_by'
                            position: '4'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'ba1732d63835403a869fa5c81b49b06a'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'state'
                            value: 'draft'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'ba2a23be54bd4b1ca94c82889938411d'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'resubmitted_at'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'ba5be85e77e547128335a9d20e52aba9'
                        key: {
                            sys_security_acl: '967417d4dcdc4a0ba85dd71cea3373ae'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'babd50fd5807489895defd9cd62a1b40'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.end_split'
                            position: '11'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'bb32dbe2a6d94187b8e708eb1b17913a'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'placement'
                        }
                    },
                    {
                        table: 'sys_ui_form_section'
                        id: 'bbac257d7a2b4b27bece1e8a09c5c8d6'
                        key: {
                            sys_ui_form: {
                                id: '1aa2f709f61b4a878d9eb61ffef6b4ec'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            sys_ui_section: {
                                id: '0a9df7c53973407b814c3b8de91acb41'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Student Profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'bbbaca2c60a546cebce0645cf356875d'
                        key: {
                            sys_security_acl: 'a489f7a33d574d828fad2aebfc011879'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'bc88e6516392408a94cd5204cb374f89'
                        key: {
                            sys_security_acl: '005908016e6a4fb1b2166e7789b460f9'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'bca7be6b9de44fd8b9e2830105b6613c'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'missing_requirements'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'bd2fceaf55a64faabe270b4b8d6d0264'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'active_enrollment_key'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'bdfe138bfc6b44f78dd993ae91bdb97a'
                        key: {
                            sys_security_acl: '38658a1ef3664fddb0b55161665bde47'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'be3e21effa974089b1282e6ffe5b6f65'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'is_current'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'be8e666d071940dc89febd4a8e975b55'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'active_pair_key'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_section'
                        id: 'bec3bfccd0224050bac42d4a3a8626de'
                        key: {
                            name: 'x_2320703_internma_app'
                            caption: 'Confirmation and Reminders'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'bed14e3b944b404b92855738e11daf36'
                        key: {
                            sys_ui_section: {
                                id: '5a246244464d4c7ba1f238c1d20e3fed'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Document Extraction and Consent'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'extracted_data_json'
                            position: '9'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'bfa065d45865409dba2596c6097d6fbe'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'state'
                            value: 'placement_confirmed'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'bfd93754bc0c4a508fa661369d15e97b'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'end_date'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c014dcc875304c009b447c779ccc6ada'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sp_page'
                        id: 'c1449a2eec8447d4a368093847536756'
                        key: {
                            id: 'im_profile'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c1dffebb7e6742e580a589634080bbe1'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'action_type'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'c206dcfe2e334562ada7a47f00d87508'
                        key: {
                            sys_security_acl: '53e55949e0914271a5b3bba69316ea41'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'c32316127258469d8bca8e6bc5d168e5'
                        key: {
                            sys_ui_section: {
                                id: '0a9df7c53973407b814c3b8de91acb41'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Student Profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.begin_split'
                            position: '0'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c34f0e7f4f8c4256bf0042d2634b6ab7'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c3e81ed916fe4d3fbc13d09f93b3a384'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'semantic_cache_json'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c4cb71af4b354eacb0cecef78e6f3d43'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'semester'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'c4ffc7876ed74b0ababa81661c05f685'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extracted_data_json'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'c5d6f35cbb4b45f4bae005ccefe8752f'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'status'
                            value: 'closed'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c5f148628168408195c4f5c66f68450a'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'start_date'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'c619373bdc6e4daca6fa1638f3cc5354'
                        key: {
                            sys_security_acl: '6ef96c0a6b404dda810160e9e847bcd3'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'c647a9617a0240a9971762af12c0c664'
                        key: {
                            sys_security_acl: '2aeb567f10fc4f0fa3e042228ddefffe'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c69dd9b1c0154cf7aa0d7c8ec5127625'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'scoring_version'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'c6bb1814be2445df950b70fe5970429f'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'enrolled_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'c6c7fb9694be43cabe6e97ee72a30d34'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'work_setup'
                            value: 'hybrid'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'c7072db4df1844089f48c3b8a0fa600d'
                        key: {
                            sys_ui_section: {
                                id: 'bec3bfccd0224050bac42d4a3a8626de'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Confirmation and Reminders'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.end_split'
                            position: '11'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'c797820cf6884e80b66ec0d041925684'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'min_value'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'c7c02dcd989341078bb34b12370d8eea'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'academic_period'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'c7f2b8a4114f410f91cf6c2ebe146bd7'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'number'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'c7f51a99614741038575979c4e67e56a'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'status'
                            value: 'inactive'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'c8615232071349fb83410601dbc14344'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'organization'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'c8d1be7376934a5784025ea6ac56112b'
                        key: {
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'matching_skills'
                            position: '9'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c9d29ddd28354badbf32af01facc7847'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extracted_attachment_id'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'ca0505938897428da8ac3611a0682505'
                        key: {
                            sys_security_acl: '4003b4cac76b4de791aa55818e8ffb27'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'ca2902c6a852489891b17c6ac107dc98'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'account_type'
                            value: 'student'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'ca651a7cdb6f4b04ac29795e077dfd71'
                        key: {
                            sys_ui_section: {
                                id: '132a25e0ae8e4acf8e9416cf58b37a21'
                                key: {
                                    name: 'x_2320703_internma_req'
                                    caption: 'Placement Requirement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.split'
                            position: '4'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'caf2627d8e0c49028869d8fda870f607'
                        key: {
                            sys_security_acl: '82df72398a7d471789da53e8ec14d1c5'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'cb7040e52cc34eecb0cc5c08ec535e13'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'status'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'cbb927f56e9e43558f94b0d268e3cb39'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'score'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'cc2946b4109045ecb841bdc0b136925c'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'section'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'cc6dd935f5aa4cceaa973f501fd02081'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'current_period_lock'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'ccc67ce8485147e3887368c15d7b6014'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'section'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'cd9be7788b05494faee1c1725f1f1db3'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'status'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'ce7095c90e2b4d85b748d622b045d452'
                        key: {
                            sys_ui_section: {
                                id: '5a246244464d4c7ba1f238c1d20e3fed'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Document Extraction and Consent'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'last_extracted_at'
                            position: '6'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'cf2095929b174ac2b7741f2d587f4be1'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.begin_split'
                            position: '0'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'cff36d75224d47e39d8f008e194862d9'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'd15706c2295b4bac885ed6f940715b21'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'program_required'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'd2b7a5856eb84095bbfd3210b1294061'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'confirmed_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'd3b26dad55244f8b87ab997d822806a8'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'duration_ms'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'd552fa0129e444139ef5fcf27c80fc26'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'verified_at'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'd588606fa25042fe99205b956512e904'
                        key: {
                            sys_security_acl: 'b579376cbcb347ad8a6aacbfdf360a3c'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'd58f5093256545a183d6e54d453380ae'
                        key: {
                            sys_security_acl: 'a3d1331f580e4e27b2b509db4cdfdc19'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'd5a28edf0b444f288b9490a85a3810c0'
                        key: {
                            sys_security_acl: '7506318051ef4cc09fc65701d571429f'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: 'd603695fb761451ebbf83b2a7f082b7b'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'action_type'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'd6565eb4097144d3a3e69b80b4a0c8d3'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extracted_data_json'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: 'd693cd8f9af240d1a0695363ceb2b794'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'status'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'd6c869fb41d94f5a9cea6ff8cef9ac3d'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'is_current'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'd7065f4503b54b6e93eba1e3d931bc0a'
                        key: {
                            sys_ui_section: {
                                id: 'bec3bfccd0224050bac42d4a3a8626de'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Confirmation and Reminders'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'institutional_verified'
                            position: '3'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'd79e9687013a4c2da4443565dc7e6fec'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'semester'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'd7acd64e25e946f4aa070c31435c6c86'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'min_year_level'
                            position: '10'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'd7b88139217345429a066a36aaa93769'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'assigned_at'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'd7c2ab46f09a488f851174aa6e03b267'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'provenance'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'dab86981804340e1abf7f31b89e2ad79'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'db564deefa0b4252ad9bf06f3efb5520'
                        key: {
                            sys_ui_section: {
                                id: '132a25e0ae8e4acf8e9416cf58b37a21'
                                key: {
                                    name: 'x_2320703_internma_req'
                                    caption: 'Placement Requirement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'placement'
                            position: '1'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'dba9b54c7fc34ce4bddf0272e1be82d9'
                        key: {
                            sys_security_acl: '816e130bab104018af843a4572738806'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'dbe9a37dc05945f9a67c21cd2210e543'
                        key: {
                            sys_security_acl: '6c3bc7050ff24ffab53e311bb2db930f'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_form_section'
                        id: 'dc1a6d4c62844abd8ee7ef30d26d36a9'
                        key: {
                            sys_ui_form: {
                                id: '3caf15b12b5b4899a968e946b6f65dc9'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            sys_ui_section: {
                                id: 'bec3bfccd0224050bac42d4a3a8626de'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Confirmation and Reminders'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'dc8c76a321b54de392690cd7bef3482b'
                        key: {
                            sys_security_acl: '5541e9edb3e94949baa0e072677bec15'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'dc92e8bed141450eb0be3ac0bed34bbc'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'breakdown_json'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'dd0ccaadf8724e08a54f30bf12030046'
                        key: {
                            sys_security_acl: 'a660e4cebb384c6894a081e8a16ad84f'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'dd358e9e149449a39c8a329dd1d3a206'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extracted_overrides_version'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'dd3c59e5a81a4be6916630fec78f5045'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'withdrawal_reason'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'de48beb674b24a26a7e7a33e40f1a7af'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'eligible'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'de4c6a11015d47b2a639b21026341c46'
                        key: {
                            sys_ui_section: {
                                id: 'bec3bfccd0224050bac42d4a3a8626de'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Confirmation and Reminders'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.begin_split'
                            position: '0'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'de64447e356e442e96073559ec7a3e36'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extraction_error'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'dec7ec5bf09144a1ae6c0fb79350c961'
                        key: {
                            sys_ui_section: {
                                id: 'f542e7d0e9474b55b2473a17dcce1f37'
                                key: {
                                    name: 'x_2320703_internma_evidence'
                                    caption: 'Application Evidence'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'requirement'
                            position: '2'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'def80ce938944d3e9923af64ca63316a'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'last_extracted_at'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'df17aa5510b04679b6f38ff60122a384'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extracted_attachment_id'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'dfb9436853f542328207042d00bf1211'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'placement_outcome'
                            value: 'placement_confirmed'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'e0a1a10a24a44577977325c4fb42a55c'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'adviser'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'e0b3ea6eb98545f9b1401ea83d98f5a3'
                        key: {
                            sys_security_acl: 'c18981959e314fcb837ae71c53b8edcc'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_index'
                        id: 'e0df404f1ab64abc92e96d7895943dc8'
                        key: {
                            logical_table_name: 'x_2320703_internma_section'
                            col_name_string: 'academic_period,primary_adviser,active'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'e0e92f83d21142eeb77c03c4ad3be9c1'
                        key: {
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'student'
                            position: '1'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'e12a7de1e1b747d3a195e084558a526e'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'description'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'e1599ffdf020422a9a68166661771d60'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'section_key'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: 'e181d71744244ffdafdde4f587a341f9'
                        key: {
                            logical_table_name: 'x_2320703_internma_app'
                            col_name_string: 'state,sys_updated_on'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'e1bd2afdbe634721be48fdf9b7307e61'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'academic_period'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'e2051a28cafd47289df05e53088408b5'
                        key: {
                            sys_security_acl: '6bf8f895a6cc43c7ba783f88cb0197d9'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'e2787220459e471eaec40d162cebc690'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'enrolled_by'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'e34a10b152eb4883a9a17bd15cb9c2b5'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'generation_batch_id'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: 'e369f56062af49faa76da07320530e14'
                        key: {
                            logical_table_name: 'x_2320703_internma_app'
                            col_name_string: 'active_pair_key'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'e3b9c7870eae4dc7ba377b803ef5a7e9'
                        key: {
                            sys_security_acl: '6b706de36ac644f5b515bc9db1c6478b'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'e4af2778b2104b899dd361118f05f7a0'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'profile_status'
                            value: 'ready_for_review'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'e5474145424245eb830f2d9dd59e14f5'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'interests'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'e54dc6cc45ad47a489ec714f224c6858'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'status'
                            value: 'generated'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'e5b21014347f481cbe2c573de0a15be7'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'e5de7645021b4d5194b5a7400cd37ece'
                        key: {
                            sys_ui_section: {
                                id: '843515b572a64c8e8a3894fde9318f48'
                                key: {
                                    name: 'x_2320703_internma_placement'
                                    caption: 'Internship Placement'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'deadline'
                            position: '4'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'e66de5b84a974722a3d5e5bf33722767'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'student'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'e68e81b218564f58860003de89ecbb09'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'reminder_count'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'e6efd145428a4ca5aefe758af521571b'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'approval_status'
                            value: 'closed'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'e719a3e08b614484b9bd322ec1e4f417'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'academic_period'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'e7d6c2730a8b4b96a182508f550cff47'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'capacity'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'e80a2a01647041abbeb3a805835b1e99'
                        key: {
                            sys_security_acl: '1f18a18fd34640b5adfcb30aaa7ea049'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'e9109fdec95a4dcfbcdfd90bf61d3417'
                        key: {
                            sys_security_acl: '7873a7f35faa47889ad897307416f36e'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'e914f758d26c4d3089ac01c91cdaa592'
                        key: {
                            sys_security_acl: 'd63eb32ccd464e618cfacb8b2a55a85d'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'e9587a043cf04120ab4ba46f4e10fd32'
                        key: {
                            sys_ui_section: {
                                id: 'f542e7d0e9474b55b2473a17dcce1f37'
                                key: {
                                    name: 'x_2320703_internma_evidence'
                                    caption: 'Application Evidence'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.end_split'
                            position: '7'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'e99030dd1ff044fa9c46cccc15bfcd42'
                        key: {
                            sys_ui_section: {
                                id: 'f542e7d0e9474b55b2473a17dcce1f37'
                                key: {
                                    name: 'x_2320703_internma_evidence'
                                    caption: 'Application Evidence'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'verified'
                            position: '4'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'ea3b39a64b9b458f85fdf1c3271f2178'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'resubmitted_at'
                            position: '14'
                        }
                    },
                    {
                        table: 'sp_page'
                        id: 'ea4738c692cb4354ad28c51fa7580207'
                        key: {
                            id: 'im_app_review'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'ea718940bba14fb49ccb3498f551b35f'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'confirmed_by'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'ea90d9d0f6954a9db2d00854a6829a4e'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'acted_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'eac9e77ff82843d3b7a06966c704984c'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: 'ead81f7293bb4cf08862316d9320379c'
                        key: {
                            name: 'x_2320703_internma_evidence'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'eb1f7245159f4a669a978a3478466d1a'
                        key: {
                            sys_security_acl: '3d2b955edfdf416eace44cb329a21209'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_index'
                        id: 'eb49434965b24cd39770c7af07e20d82'
                        key: {
                            logical_table_name: 'x_2320703_internma_academic_period'
                            col_name_string: 'status,is_current'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'eb9fdbd0c2cd482d9060c58d971d09b5'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'location'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'ec6174c8f6e945a69ebf7b8a2194001a'
                        key: {
                            sys_security_acl: '6c70fdb45e3f41f3b48c84220de9ba26'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'eca64a8ab1ce40d199fb917776a64bad'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'institutional_verified'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'ed2567dd06934273b0850ce8f61e1c8d'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'work_setup'
                            value: 'remote'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'ed903e6e775f4f79ab71eb7870442cd8'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'submitted_at'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'ee67f1cc1c404bd7a2dc40546550635a'
                        key: {
                            sys_security_acl: 'a2252282c916478184143d0d93b6ca07'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_index'
                        id: 'ee72af022698443a8c1057742e909529'
                        key: {
                            logical_table_name: 'x_2320703_internma_enrollment'
                            col_name_string: 'student,status,academic_period'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'ee80f6cf1dc94b84ab21552334b6c004'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'state'
                            value: 'under_adviser_review'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'eec33df84c51412c9a372a711eac378b'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'status_reason'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'ef03537fe54d401280569f561fa1522e'
                        key: {
                            sys_ui_section: {
                                id: '5a246244464d4c7ba1f238c1d20e3fed'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Document Extraction and Consent'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.begin_split'
                            position: '0'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'efa5b045164942648a3ac50597f849fd'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'assignment_mode'
                            value: 'reassigned'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'efe28f63405249669f5c68032f71150b'
                        key: {
                            sys_ui_section: {
                                id: '0a9df7c53973407b814c3b8de91acb41'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Student Profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'interests'
                            position: '11'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'eff38676d8bf4e67863338f6300c028a'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'assignment_exception_reason'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'f067181331e24a1181870406e093b8a4'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'ownership_source'
                            value: 'provisioned'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'f0ed9653ea8d460d8b3f1a5c84b017fb'
                        key: {
                            sys_security_acl: '21c0d60a17af4696947d5f3ca7439ab5'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'f0f80ee551b9457e9e99d17be954f4cc'
                        key: {
                            sys_security_acl: 'cb681261ff044ebf80e1be2ee5713785'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'f15a34e14b724f1b885b39b358dec25b'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'state'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'f193b916e3e94185a7d59f10781146fd'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'requirement_type'
                            value: 'year_level'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: 'f21c01d9534b41dc98eb76ede2e38943'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'ownership_source'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'f22e35443027423a91a36e3e0fe17657'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extraction_status'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: 'f23ff84c348d4d68adca215fee747490'
                        key: {
                            logical_table_name: 'x_2320703_internma_academic_period'
                            col_name_string: 'period_key'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'f27c75e01ca94bf49f2b9824bc51d99e'
                        key: {
                            sys_ui_section: {
                                id: 'bec3bfccd0224050bac42d4a3a8626de'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Confirmation and Reminders'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'host_accepted'
                            position: '1'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'f37d1a988c9f40d1a91f305067edad24'
                        key: {
                            name: 'x_2320703_internma_app'
                            element: 'resubmitted_at'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'f37e23bb46c64f598cd685d07273c8ba'
                        key: {
                            sys_security_acl: '3bce6be022064fb1a8fba8805114171a'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'f38df4b3587e48d6a43abca507db1bc1'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'state'
                            position: '6'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'f3f7ef2eae164721b5f0e6eb12131ca8'
                        key: {
                            sys_ui_section: {
                                id: '0a9df7c53973407b814c3b8de91acb41'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Student Profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'profile_status'
                            position: '6'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'f4294275a26c444388866e4ee1b0fdd1'
                        key: {
                            sys_ui_section: {
                                id: '967e8b01ad0d49578c367268c0e90d79'
                                key: {
                                    name: 'x_2320703_internma_rec'
                                    caption: 'AI Recommendation'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'error_message'
                            position: '12'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'f462c22d74ed45b69da7f60a0fd6c0c6'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'ownership_source'
                            value: 'associated'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'f4bc4aa259fc4a1f84d5e4384e8a33e5'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'preferred_industry'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'f51af8ce457f4bea8e9c24741610223a'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            element: 'application'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_section'
                        id: 'f542e7d0e9474b55b2473a17dcce1f37'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            caption: 'Application Evidence'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'f57287ba6dbc4ee4b96ec4e00ea4a6ac'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'last_action_reason'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'f582ef694369477f8cf857a027c44769'
                        key: {
                            sys_ui_section: {
                                id: 'f542e7d0e9474b55b2473a17dcce1f37'
                                key: {
                                    name: 'x_2320703_internma_evidence'
                                    caption: 'Application Evidence'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'reviewer'
                            position: '5'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'f5c79bde56b645749bd3ee6c741094d5'
                        key: {
                            sys_ui_section: {
                                id: '0a9df7c53973407b814c3b8de91acb41'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Student Profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'user'
                            position: '1'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'f6a616d9725f407c8735dead1d1d1859'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'reason'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'f6bbc05d78fe409f8b33677ec58e10cc'
                        key: {
                            sys_security_acl: 'c5c694e6eb0b49c19f16f5101bc5380d'
                            sys_user_role: {
                                id: 'ac96a3d0b2ba4c1fa0fb9314521cc4e6'
                                key: {
                                    name: 'x_2320703_internma.adviser'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'f6f08943c7e247c9abc7eaf2920e523c'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'active_resume_attachment'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'f6fa858164714778b34dbe6a4177b068'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'new_adviser'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'f7a81fc40e7341189c193e5187b1de39'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'program'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'f7bc62adf07d4d8a99d4192ae4e28035'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'reasoning'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'f7bd85ef743c4dac81abfd2454c6b113'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'skills_required'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'f7eb60a9ed8040bc9bd42b6ca9854f03'
                        key: {
                            sys_ui_section: {
                                id: '0a9df7c53973407b814c3b8de91acb41'
                                key: {
                                    name: 'x_2320703_internma_profile'
                                    caption: 'Student Profile'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: '.end_split'
                            position: '9'
                        }
                    },
                    {
                        table: 'sys_ui_element'
                        id: 'f80b32ec6018498eb5616902fcf73529'
                        key: {
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            element: 'withdrawal_reason'
                            position: '15'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'f8120fc8c20a425bbf075085db374941'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'status'
                            value: 'dropped'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'f844a42375f84cd2abf2e98a915e044e'
                        key: {
                            name: 'x_2320703_internma_assignment_log'
                            element: 'previous_adviser'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'f854e893514a49bd917abf1ec72419a9'
                        key: {
                            sys_security_acl: 'cb297830ad6a4886ad9e2b15e63768d6'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'f88950134cd94afe953f5ce1f070ea97'
                        key: {
                            name: 'x_2320703_internma_placement'
                            element: 'location'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'f8fb1bb3ecbf440fb35b05eae9763fa1'
                        key: {
                            sys_security_acl: '2048cc1216404f4db4db923a375fd1fb'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'f942bc86d8604a04a08c326e359f9e8f'
                        key: {
                            sys_security_acl: '885d02422d5642049fa50cb98abe5cbf'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'f94e371ce7cf4f0ebcd434d9ae0f19d4'
                        key: {
                            name: 'x_2320703_internma_managed_account'
                            element: 'account_type'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: 'f990d7a2782940e9a3d739a7d6746a95'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'extraction_status'
                        }
                    },
                    {
                        table: 'sys_ui_form_section'
                        id: 'f9aa21bbff8a4d01b239be6aceaf0141'
                        key: {
                            sys_ui_form: {
                                id: '3caf15b12b5b4899a968e946b6f65dc9'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                            sys_ui_section: {
                                id: '03a321e464984f1eb79daf607463b310'
                                key: {
                                    name: 'x_2320703_internma_app'
                                    caption: 'Placement Application'
                                    view: {
                                        id: 'Default view'
                                        key: {
                                            name: 'NULL'
                                        }
                                    }
                                    sys_domain: 'global'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'fa18c11521394dd7892d8a24a3eab7ff'
                        key: {
                            name: 'x_2320703_internma_section'
                            element: 'academic_period'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'fa1a791ad43c479a9d466dcd5ae1c456'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'active_enrollment_key'
                            language: 'en'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: 'fa42e44544b04283970bf30b26851700'
                        key: {
                            name: 'x_2320703_internma_rec'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'fa7f0c272dc74825bdf0ff85273da6aa'
                        key: {
                            sys_security_acl: '6df073c2d4874088a685caefc689a2c1'
                            sys_user_role: {
                                id: 'ac0e0af4a7f54c9b88af1c7cff0e22bf'
                                key: {
                                    name: 'x_2320703_internma.student'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'fac29c5e4b514c8c928422e10016b6ee'
                        key: {
                            name: 'x_2320703_internma_rec'
                            element: 'eligible'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'facf69669d1c4e60a2c6c853ee1dff78'
                        key: {
                            name: 'x_2320703_internma_enrollment'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'fbcf452a03654ef793df734d06bae46a'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'start_date'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ui_form'
                        id: 'fbfcf40ede8b4b0487e5e652997ababd'
                        key: {
                            name: 'x_2320703_internma_evidence'
                            view: {
                                id: 'Default view'
                                key: {
                                    name: 'NULL'
                                }
                            }
                            sys_domain: 'global'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'fc76b7ecf7544ac992379086572d8310'
                        key: {
                            name: 'x_2320703_internma_profile'
                            element: 'latest_match_batch_id'
                        }
                    },
                    {
                        table: 'sys_security_acl_role'
                        id: 'fe1293e147774e09bc0299f97d01a563'
                        deleted: true
                        key: {
                            sys_security_acl: '70c47949ec434c2cbec9c158a910838b'
                            sys_user_role: {
                                id: '36adccf0236d4cbf823acfdbb32f048c'
                                key: {
                                    name: 'x_2320703_internma.admin'
                                }
                            }
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'fe55fc3890cf4453a1d1d0901bd43940'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                            element: 'name'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: 'fe8d98b74c9f4f77897c3589c8e66ce9'
                        key: {
                            name: 'x_2320703_internma_academic_period'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'ffab907a4fe34c79b1f9598946a8e550'
                        key: {
                            name: 'x_2320703_internma_req'
                            element: 'requirement_type'
                            value: 'skill'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                ]
            }
        }
    }
}
